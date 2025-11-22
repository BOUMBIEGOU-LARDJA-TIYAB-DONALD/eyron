import { hash } from "@node-rs/argon2";
import db from "../data/prepare.js";

export async function verifycode(req, res) {
    try {
        let { mail, code } = req.body;
        
        // Chercher le code correct
        const codeRecord = await db('codes')
            .where({ email: mail, code: parseInt(code) })
            .where('created_at', '>', new Date(Date.now() - 15 * 60 * 1000))
            .first();
        
        if (!codeRecord) {
            return res.code(404).send("Code invalide ou expiré");
        }
        
        // Supprimer le code utilisé
        await db('codes').where({ email: mail, code: parseInt(code) }).del();
        
        return res.send({ success: true });
        
    } catch (error) {
        console.log(error);
        return res.code(500).send("Erreur");
    }
}

export async function registeruser(req, res, app) {
    try {
        let { name, mail, password, conf } = req.body;
        
        if (password !== conf) {
            return res.code(400).send("Les mots de passe ne correspondent pas");
        }
        
        password = await hash(password);
        
        // Insérer l'utilisateur
        await db('users').insert({
            id: Date.now(),
            name: name,
            email: mail,
            password: password,
            isadmin: false
        });
        
        // ✅ GÉNÉRER UN CODE DE VÉRIFICATION
        const verificationCode = Math.floor(100000 + Math.random() * 900000);
        
        // ✅ SAUVEGARDER LE CODE
        await db('codes').insert({
            email: mail,
            code: verificationCode,
            created_at: new Date()
        });
        
        // ✅ ENVOYER L'EMAIL DE VÉRIFICATION
        await req.server.mailer.sendMail({
            to: mail,
            subject: "Bienvenue sur TechStore - Confirmez votre email",
            html: `
                <h2 style="color: #00d4ff;">Bienvenue ${name} ! 🎉</h2>
                <p>Voici votre code de vérification :</p>
                <h1 style="color: #00d4ff; font-size: 2.5rem;">${verificationCode}</h1>
                <p>Ce code est valide pendant 15 minutes.</p>
                <p>Saisissez ce code pour activer votre compte.</p>
                <hr style="border-color: #333;">
                <p style="color: #888; font-size: 0.9rem;">
                    Si vous n'êtes pas à l'origine de cet enregistrement, ignorez cet email.
                </p>
            `
        });
        
        // ✅ REDIRIGER VERS LA PAGE DE VÉRIFICATION
        return res.redirect("/verify");
        
    } catch (error) {
        console.log(error);
        return res.code(400).send("Erreur lors de l'inscription");
    }
}

export async function logout(req, res) {
    if (req.session.user) {
        req.session.delete()
        res.redirect("/")
    } else {
        res.code(200).send()
    }
}

export async function createOrder(con, req, res, app) {
    if (con) {
        try {
            let { items, total, address, phone } = req.body
            items = JSON.parse(items)
            
            const order = await db('orders').insert({
                id: Date.now(),
                user_id: req.session.user.id,
                user_email: req.session.user.mail,
                items: JSON.stringify(items),
                total: total,
                address: address,
                phone: phone,
                status: 'pending',
                created_at: new Date()
            }).returning('*');

            // Envoyer l'email de confirmation à l'admin
            const adminEmail = process.env.ADMIN_EMAIL;
            const itemsHtml = items
                .map(item => `<li>${item.name} - Quantité: ${item.quantity} - ${item.price}€</li>`)
                .join('');
            
            const message = `
            <h2 style="color: #00d4ff;">Nouvelle commande reçue!</h2>
            <hr style="border-color: #333;">
            <p><strong>Numéro de commande:</strong> #${order.id}</p>
            <p><strong>Email client:</strong> ${req.session.user.mail}</p>
            <p><strong>Adresse de livraison:</strong> ${address}</p>
            <p><strong>Téléphone:</strong> ${phone}</p>
            <hr style="border-color: #333;">
            <h3 style="color: #00d4ff;">Produits commandés:</h3>
            <ul>
                ${itemsHtml}
            </ul>
            <hr style="border-color: #333;">
            <h3 style="color: #00d4ff;">Total: ${total}€</h3>
            `;

            await req.server.mailer.sendMail({
                to: adminEmail,
                subject: "Nouvelle commande #" + order.id,
                html: message
            });
            await req.server.mailer.sendMail({
                to: req.session.user.mail,
                subject: "Nouvelle commande #" + order.id,
                html: message
            });
            return res.type("application/json").send({ 
                success: true, 
                order: order 
            })
        } catch (error) {
            console.log(error)
            return res.code(500).send("Erreur lors de la création de la commande")
        }
    } else {
        return res.code(403).send("Non authentifié")
    }
}
export async function createProduct(req, res) {
    try {
        // ⚠️ On supporte les deux formats : JSON (recommandé) ou x-www-form-urlencoded
        let { name, description, price, image, stock } = req.body;
        // Parfois, req.body arrive sous forme de Buffer, alors on tente JSON.parse
        if (typeof name === 'undefined' && Buffer.isBuffer(req.body)) {
            const temp = JSON.parse(req.body.toString());
            name = temp.name;
            description = temp.description;
            price = temp.price;
            image = temp.image;
            stock = temp.stock;
        }
        if (!name || !price) return res.code(400).send("Champs requis manquants");
        const product = await db('products').insert({
            id: Date.now(),
            name, description, 
            price: parseFloat(price),
            image,
            stock: parseInt(stock),
            created_at: new Date()
        }).returning('*');
        return res.type("application/json").send(product[0])
    } catch (error) {
        console.log(error)
        return res.code(500).send("Erreur")
    }
}

export async function sendresetmail(req, res, app) {
    try {
        let { mail } = req.body;
        
        // Vérifier si l'utilisateur existe
        const user = await db('users').where({ email: mail }).first();
        if (!user) {
            return res.code(404).send("Utilisateur non trouvé");
        }
        
        // Générer un code aléatoire de 6 chiffres
        const code = Math.floor(100000 + Math.random() * 900000);
        
        // Sauvegarder le code dans la table 'codes'
        await db('codes').insert({
            email: mail,
            code: code,
            created_at: new Date()
        });
        
        // Envoyer l'email avec le code
        await req.server.mailer.sendMail({
            to: mail,
            subject: "Réinitialisation de votre mot de passe - TechStore",
            html: `
                <h2 style="color: #00d4ff;">Réinitialisation du mot de passe</h2>
                <p>Voici votre code de réinitialisation :</p>
                <h1 style="color: #00d4ff; font-size: 2.5rem;">${code}</h1>
                <p>Ce code est valide pendant 15 minutes.</p>
                <p>Si vous n'avez pas demandé cette réinitialisation, ignorez cet email.</p>
            `
        });
        
        return res.redirect("/mail");
    } catch (error) {
        console.log(error);
        return res.code(500).send("Erreur lors de l'envoi");
    }
}

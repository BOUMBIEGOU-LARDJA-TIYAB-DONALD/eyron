import db from "../data/prepare.js";
import { hash } from "@node-rs/argon2";



export async function updateProduct(req, res) {
    try {
        const { id } = req.params;
        let { name, description, price, image, stock } = req.body;
        // Si le frontend envoie du raw JSON :
        if (typeof name === 'undefined' && Buffer.isBuffer(req.body)) {
            const temp = JSON.parse(req.body.toString());
            name = temp.name; description = temp.description; price = temp.price; image = temp.image; stock = temp.stock;
        }
        await db('products').where({ id }).update({
            name, description,
            price: parseFloat(price),
            image,
            stock: parseInt(stock)
        });
        return res.send({ success: true })
    } catch (error) {
        console.log(error)
        return res.code(500).send("Erreur")
    }
}

export async function updateOrder(req, res) {
    try {
        const { id } = req.params;
        let { status } = req.body
        
        await db('orders').where({ id }).update({
            status: status
        });
        
        return res.send({ success: true })
    } catch (error) {
        console.log(error)
        return res.code(500).send("Erreur")
    }
}
// ... imports existants ...

export async function verifyreset(req, res) {
    try {
        let { mail, code } = req.body;
        
        // Vérifier si le code existe et est valide (moins de 15 minutes)
        const codeRecord = await db('codes')
            .where({ email: mail, code: parseInt(code) })
            .where('created_at', '>', new Date(Date.now() - 15 * 60 * 1000))
            .first();
        
        if (!codeRecord) {
            return res.code(404).send("Code invalide ou expiré");
        }
        
        // Code valide
        return res.send({ success: true });
    } catch (error) {
        console.log(error);
        return res.code(500).send("Erreur");
    }
}

export async function changepass(req, res) {
    try {
        let { mail, code, newPassword } = req.body;
        
        // Vérifier le code
        const codeRecord = await db('codes')
            .where({ email: mail, code: parseInt(code) })
            .where('created_at', '>', new Date(Date.now() - 15 * 60 * 1000))
            .first();
        
        if (!codeRecord) {
            return res.code(404).send("Code invalide");
        }
        
        // Hasher le nouveau mot de passe
        const hashedPassword = await hash(newPassword);
        
        // Mettre à jour le mot de passe
        await db('users').where({ email: mail }).update({
            password: hashedPassword
        });
        
        // Supprimer le code utilisé
        await db('codes').where({ email: mail, code: parseInt(code) }).del();
        
        return res.redirect("/login");
    } catch (error) {
        console.log(error);
        return res.code(500).send("Erreur");
    }
}

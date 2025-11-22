import { verify, verifySync } from "@node-rs/argon2"
import db from "../data/prepare.js"

export function isconnected(req) {
    if(req.session.user) {
        return true
    }
    return false
}

export async function authlogin(req, res) {
    try {
        // ✅ req.body vient déjà du parsing du middleware
        const { mail, password } = req.body;
        
        const user = await db('users')
            .select('password', 'id', 'isadmin', 'email')
            .where({ email: mail })
            .first();

        if(!user) {
            return res.code(404).send("Utilisateur non trouvé")
        }

        const { password: hashedPassword, id, isadmin } = user;
        
        if(await verify(hashedPassword, password)) {
            req.session.set("user", {
                "id": id,
                "mail": mail,
                "isadmin": isadmin
            })
            return res.redirect("/")
        } else {
            return res.code(401).send("Mot de passe incorrect")
        }

    } catch (error) {
        console.log(error)
        return res.code(500).send("Erreur de connexion")
    }
}

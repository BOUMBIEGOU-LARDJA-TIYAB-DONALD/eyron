import db from "../data/prepare.js"

export async function getProducts(req, res) {
    try {
        const products = await db('products').select('*');
        return res.type("application/json").send(products)
    } catch (error) {
        console.log(error)
        return res.code(500).send("Erreur lors de la récupération des produits")
    }
}

export async function getProductById(req, res) {
    try {
        const { id } = req.params;
        const product = await db('products').where({ id }).first();
        if (!product) {
            return res.code(404).send("Produit non trouvé")
        }
        return res.type("application/json").send(product)
    } catch (error) {
        console.log(error)
        return res.code(500).send("Erreur")
    }
}

export async function getOrders(req, res) {
    if (req.session.user) {
        try {
            const orders = await db('orders')
                .where({ user_id: req.session.user.id })
                .select('*');
            return res.type("application/json").send(orders)
        } catch (error) {
            console.log(error)
            return res.code(500).send("Erreur")
        }
    } else {
        return res.code(403).send("Non authentifié")
    }
}

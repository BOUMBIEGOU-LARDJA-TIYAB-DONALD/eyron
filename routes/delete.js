import db from "../data/prepare.js"

export async function deleteProduct(req, res) {
    try {
        const { id } = req.params;
        
        await db('products').where({ id }).del();
        
        return res.send({ success: true })
    } catch (error) {
        console.log(error)
        return res.code(500).send("Erreur")
    }
}
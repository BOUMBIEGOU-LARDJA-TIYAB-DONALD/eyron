export async function showpages(req, res) {
    let pages = ["login", "signup", "cart", "product-detail", "reset", "mail", "verify", "product", "checkout", "admin", "404"];
    let page = req.params.page;

    if (pages.includes(page)) {
        return res.type("text/html").sendFile(`${page}.html`);
    } else {
        return res.code(404).sendFile("404.html");
    }
}

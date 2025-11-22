import { fastify } from "fastify";
import fastifyStatic from "@fastify/static";
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { readFile } from "node:fs/promises";
import dotenv from "dotenv";

dotenv.config();

import { getProducts, getProductById, getOrders } from "./routes/get.js";
import { showpages } from "./utils/showpage.js";
import { isconnected, authlogin } from "./utils/verify.js";
import secureSession from '@fastify/secure-session';
import { registeruser, logout, createOrder, createProduct, verifycode, sendresetmail } from "./routes/post.js";
import fastifyFormbody from "@fastify/formbody";
import { updateProduct, updateOrder, verifyreset, changepass } from "./routes/put.js";
import { deleteProduct } from "./routes/delete.js";
import { initMailer } from "./utils/mailer.js";
import fastifyMultipart from '@fastify/multipart';

export const dossier = dirname(fileURLToPath(import.meta.url));
const key = await readFile(join(dossier, "secret-key"));

const app = fastify();

// ✅ Initialiser le mailer directement (pas comme plugin)
const mailer = await initMailer();
app.decorate('mailer', mailer);

// ✅ Enregistrer les plugins
app.register(fastifyMultipart);
app.register(secureSession, {
    sessionName: 'session',
    cookieName: 'session',
    key: Buffer.from(key.toString('hex'), 'hex'),
    expiry: 24 * 30 * 60,
    cookie: { path: '/' }
});

app.register(fastifyFormbody);
app.register(fastifyStatic, {
    root: join(dossier, 'templates'),
    prefix: "/",
});

// ✅ ROUTES PUBLIQUES - Pages HTML
app.get("/", async (req, res) => res.type("text/html").sendFile("index.html"));
app.get("/product", async (req, res) => res.type("text/html").sendFile("product.html"));
app.get("/cart", async (req, res) => res.type("text/html").sendFile("cart.html"));
app.get("/login", async (req, res) => res.type("text/html").sendFile("login.html"));
app.get("/signup", async (req, res) => res.type("text/html").sendFile("signup.html"));
app.get("/reset", async (req, res) => res.type("text/html").sendFile("reset.html"));
app.get("/verify", async (req, res) => res.type("text/html").sendFile("verify.html"));
app.get("/checkout", async (req, res) => res.type("text/html").sendFile("checkout.html"));
app.get("/mail", async (req, res) => res.type("text/html").sendFile("mail.html"));
app.get("/product-detail", async (req, res) => res.type("text/html").sendFile("product-detail.html"));

// ✅ Page Admin (protégée)
app.get("/admin", async (req, res) => {
    if (isconnected(req) && req.session.user?.isadmin) {
        return res.type("text/html").sendFile("admin.html");
    }
    return res.code(403).redirect("/login");
});


// ✅ Page 404
app.get("/404", async (req, res) => res.type("text/html").sendFile("404.html"));

// ✅ API PUBLIQUE - GET
app.get("/data/products", getProducts);
app.get("/data/product/:id", getProductById);
app.get("/data/orders", getOrders);

// ✅ API AUTH
app.post("/log/user", authlogin);
app.post("/register/user", (req, res) => registeruser(req, res, app));
app.post("/logout/user", logout);
app.post("/verifycode", (req, res) => verifycode(req, res));
app.post("/sendresetmail", (req, res) => sendresetmail(req, res, app));
app.post("/verifyreset", verifyreset);
app.post("/changepass", changepass);

// ✅ API COMMANDES
app.post("/data/order", async (req, res) => createOrder(isconnected(req), req, res, app));

// ✅ API ADMIN PRODUITS
app.post("/admin/product", (req, res) => {
    if (isconnected(req) && req.session.user?.isadmin) {
        return createProduct(req, res);
    }
    return res.code(403).send("Non autorisé");
});

app.put("/admin/product/:id", (req, res) => {
    if (isconnected(req) && req.session.user?.isadmin) {
        return updateProduct(req, res);
    }
    return res.code(403).send("Non autorisé");
});


app.delete("/admin/product/:id", (req, res) => {
    if (isconnected(req) && req.session.user?.isadmin) {
        return deleteProduct(req, res);
    }
    return res.code(403).send("Non autorisé");
});

// ✅ ROUTING DYNAMIQUE (À LA FIN!)
app.get("/:page", showpages);

// ✅ LANCEMENT
const start = async () => {
    const PORT = process.env.PORT || 3000;
    await app.listen({ port: PORT, host: "0.0.0.0" });
    console.log("✅ Serveur e-commerce opérationnel sur le port", PORT);
};

start();
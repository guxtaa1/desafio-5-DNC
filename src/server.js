const express = require("express");
const cors = require("cors");
const { PrismaClient } = require("@prisma/client");
require("dotenv").config();

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());

// Healthcheck
app.get("/", (req, res) => res.json({ status: "ok" }));

/**
 * ROTAS ESPERADAS PELO FRONT
 * Campos: id, titulo, num_paginas, isbn, editora
 */

// GET /livros -> lista todos
app.get("/livros", async (req, res) => {
  try {
    const livros = await prisma.livro.findMany({ orderBy: { id: "asc" } });
    res.json(livros);
  } catch (e) {
    console.error(e);
    res.status(500).json({ mensagem: "Erro ao listar livros." });
  }
});

// GET /livros/:id -> um item
app.get("/livros/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const livro = await prisma.livro.findUnique({ where: { id } });
    if (!livro)
      return res.status(404).json({ mensagem: "Livro não encontrado." });
    res.json(livro);
  } catch (e) {
    console.error(e);
    res.status(500).json({ mensagem: "Erro ao buscar livro." });
  }
});

// POST /livros -> cria (RETORNA STRING, o front dá alert(response.data))
app.post("/livros", async (req, res) => {
  try {
    const { id, titulo, num_paginas, isbn, editora } = req.body;

    // validações simples
    if (
      id === undefined ||
      !titulo ||
      num_paginas === undefined ||
      !isbn ||
      !editora
    ) {
      return res.status(400).send("Preencha todos os campos obrigatórios.");
    }
    const idNum = Number(id);
    const paginasNum = Number(num_paginas);
    if (Number.isNaN(idNum) || Number.isNaN(paginasNum)) {
      return res
        .status(400)
        .send("Campos 'id' e 'num_paginas' devem ser numéricos.");
    }

    // evitar duplicidade de ID
    const existente = await prisma.livro.findUnique({ where: { id: idNum } });
    if (existente)
      return res.status(409).send("Já existe um livro com esse ID.");

    await prisma.livro.create({
      data: { id: idNum, titulo, num_paginas: paginasNum, isbn, editora },
    });

    // IMPORTANTE: front espera STRING aqui
    res.status(201).send("Livro cadastrado com sucesso!");
  } catch (e) {
    console.error(e);
    res.status(500).send("Erro ao cadastrar livro.");
  }
});

// PUT /livros/:id -> atualiza (RETORNA { mensagem })
app.put("/livros/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { titulo, num_paginas, isbn, editora } = req.body;

    const data = {};
    if (titulo !== undefined) data.titulo = String(titulo);
    if (num_paginas !== undefined) {
      const n = Number(num_paginas);
      if (Number.isNaN(n))
        return res
          .status(400)
          .json({ mensagem: "'num_paginas' deve ser numérico." });
      data.num_paginas = n;
    }
    if (isbn !== undefined) data.isbn = String(isbn);
    if (editora !== undefined) data.editora = String(editora);

    await prisma.livro.update({ where: { id }, data });
    res.json({ mensagem: "Livro atualizado com sucesso!" });
  } catch (e) {
    console.error(e);
    if (e.code === "P2025") {
      return res.status(404).json({ mensagem: "Livro não encontrado." });
    }
    res.status(500).json({ mensagem: "Erro ao atualizar livro." });
  }
});

// DELETE /livros/:id -> deleta (RETORNA { mensagem })
app.delete("/livros/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    await prisma.livro.delete({ where: { id } });
    res.json({ mensagem: "Livro removido com sucesso!" });
  } catch (e) {
    console.error(e);
    if (e.code === "P2025") {
      return res.status(404).json({ mensagem: "Livro não encontrado." });
    }
    res.status(500).json({ mensagem: "Erro ao remover livro." });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`API ouvindo em http://localhost:${PORT}`);
});

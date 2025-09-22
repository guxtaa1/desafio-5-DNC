-- CreateTable
CREATE TABLE "Livro" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "titulo" TEXT NOT NULL,
    "num_paginas" INTEGER NOT NULL,
    "isbn" TEXT NOT NULL,
    "editora" TEXT NOT NULL
);

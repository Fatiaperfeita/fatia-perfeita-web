CREATE TABLE IF NOT EXISTS pedidos (
    id TEXT PRIMARY KEY,
    cliente TEXT NOT NULL,
    whatsapp TEXT,
    sabor TEXT NOT NULL,
    tamanho TEXT NOT NULL,
    valor REAL NOT NULL,
    dataRetirada TEXT NOT NULL,
    horaRetirada TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pendente',
    embalagem BOOLEAN DEFAULT 0,
    desenho TEXT,
    imagem_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS clientes (
    id TEXT PRIMARY KEY,
    nome TEXT NOT NULL,
    whatsapp TEXT NOT NULL UNIQUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

# Instalación en local

Hay dos repositorios, [dsw-back](https://github.com/ezewheel/dsw-back) (API) y [dsw-front](https://github.com/ezewheel/dsw-front) (aplicación web).

Los pasos se probaron en WSL (Ubuntu sobre Windows) con bash. Donde los comandos cambian en Windows, también están los de cmd.

## Requisitos

| Herramienta | Versión | Instalación |
|---|---|---|
| Node.js | 24 | [nodejs.org](https://nodejs.org/) |
| pnpm | 11 o posterior | `npm install -g pnpm` |
| Docker con Compose | cualquiera reciente | [docs.docker.com](https://docs.docker.com/get-docker/) |

La base es MySQL 8.4 (Percona Server) y corre en Docker.

## 1. Clonar

```bash
git clone https://github.com/ezewheel/dsw-back.git
git clone https://github.com/ezewheel/dsw-front.git
```

## 2. Base de datos y back

Desde la carpeta del repositorio de back.

bash:

```bash
docker compose up -d
pnpm install
cp .env.example .env
pnpm start:dev
```

cmd:

```bat
docker compose up -d
pnpm install
copy .env.example .env
pnpm start:dev
```

`docker compose` crea la base `dsw` y el usuario de MySQL con el que se conecta el back. El `.env` de ejemplo ya apunta a esa base. El back crea las tablas al arrancar y queda listo cuando muestra `Servidor ejecutándose en http://localhost:3000`.

## 3. Front

En otra terminal, desde la carpeta del repositorio de front.

bash:
```bash
pnpm install
cp .env.example .env
pnpm dev
```

cmd:
```bat
pnpm install
copy .env.example .env
pnpm dev
```

La aplicación queda en `http://localhost:5173`.

## 4. Primer uso

La base arranca vacía, pero la búsqueda y las fichas de artistas, álbumes y canciones funcionan desde el principio, porque los datos musicales vienen de la API de Deezer.

Los usuarios se registran desde la aplicación. El rol de moderador no se asigna desde la aplicación, así que, para probar, este comando crea dos usuarios en la base, uno común y uno moderador. Se corre una sola vez, con el back ya iniciado.

bash:

```bash
docker exec dsw-ps8 mysql -uadmin -padmin dsw -e 'INSERT INTO user (email, password, nickname, role, created_at) VALUES ("usuario@example.com", "$2b$10$iDTCt1EiRfIgby.XWWpjeeWWxEuJUrfh0kfW57M8i.zGmicjSuqIa", "usuario", "user", NOW()), ("moderador@example.com", "$2b$10$br9r8Cdi9CW170LBke7UN.jZlzS/nUGe4YjKPFY.aCnYg/Gt9yaMy", "moderador", "moderator", NOW());'
```

cmd:

```bat
docker exec dsw-ps8 mysql -uadmin -padmin dsw -e "INSERT INTO user (email, password, nickname, role, created_at) VALUES ('usuario@example.com', '$2b$10$iDTCt1EiRfIgby.XWWpjeeWWxEuJUrfh0kfW57M8i.zGmicjSuqIa', 'usuario', 'user', NOW()), ('moderador@example.com', '$2b$10$br9r8Cdi9CW170LBke7UN.jZlzS/nUGe4YjKPFY.aCnYg/Gt9yaMy', 'moderador', 'moderator', NOW());"
```

| Rol | Email | Contraseña |
|---|---|---|
| Usuario común | `usuario@example.com` | `usuario123` |
| Moderador | `moderador@example.com` | `moderador123` |

# Propuesta TP DSW

## Grupo

### Integrantes

- 55306 - Peirone Iracelay, Bruno Santino
- 53797 - Rueda, Ezequiel Matias

### Repositorios

- [frontend app](https://github.com/ezewheel/dsw-front)
- [backend app](https://github.com/ezewheel/dsw-back)

### Pull requests

- [frontend app](https://github.com/ezewheel/dsw-front/pulls?q=is%3Apr)
- [backend app](https://github.com/ezewheel/dsw-back/pulls?q=is%3Apr)

### Documentación

- [Instalación, deploy y documentación del proyecto](docs/README.md)

`.env.test` y las credenciales `admin/admin` de `docker-compose.yml`, en el repositorio de back, son solo para desarrollo y tests locales: no se usan en ningún despliegue.

## Tecnologías

- **Backend:** Node.js, TypeScript, Express, MikroORM, MySQL, JWT, bcrypt y class-validator.
- **Frontend:** React, TypeScript, Vite, React Router, axios y CSS.
- **Datos musicales:** API pública de Deezer.
- **Deploy:** Azure (Static Web Apps, App Service y Azure Database for MySQL).

## Tema

### Descripción

El sistema consiste en una plataforma para opinar sobre música. Le dará al usuario la posibilidad de buscar artistas, álbumes y canciones y puntuar y reseñar las mismas. Funcionará como una red social donde los usuarios podrán consultar las puntuaciones y reseñas propias y de otros usuarios, así como seguir a otros usuarios y marcar entidades musicales como favoritas para estar al tanto de sus puntuaciones y reseñas.

### Modelo

![imagen del modelo](https://raw.githubusercontent.com/ezewheel/dsw-back/refs/heads/develop/domain_model.png)

## Alcance Funcional

### Alcance Mínimo

#### Regularidad:

| Req                     | Detalle                                                                                                                                                                                                                                                                                                                                                   |
| :---------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CRUD simple             | 1. CRUD Usuario<br>2. CRUD EntidadMusical\*                                                                                                                                                                                                                                                                                                               |
| CRUD dependiente        | 1. CRUD Interacción {depende de} CRUD EntidadMusical y CRUD Usuario                                                                                                                                                                                                                                                                                       |
| Listado<br>+<br>detalle | 1. Listado de álbumes filtrado por artista, muestra imagen, nombre, año y puntuación => detalle muestra listado de canciones, información del álbum, las reviews de los usuarios.<br>2. Listado de canciones filtrado por álbum muestra título, duración y puntuación => detalle muestra las reseñas de los usuarios de la canción.<br> |
| CUU/Epic                | 1. Puntuar y reseñar una entidad musical                                                                                                                                                                                                                                                                                                                  |

\*Una entidad musical es un artista, álbum o canción

\*Nota: las entidades musicales se crean para guardar su puntuación y opiniones. Su información se traerá de una API externa.

#### Aprobación:

| Req      | Detalle                                                                                                           |
| :------- | :---------------------------------------------------------------------------------------------------------------- |
| CRUD     | 1. CRUD Seguimiento {depende de} CRUD Usuario<br>2. CRUD Favorito {depende de} CRUD Usuario y CRUD EntidadMusical |
| CUU/Epic | 1. Ver listado de puntuaciones y reseñas de usuarios seguidos y entidades musicales favoritas<br>                 |

### Alcance Adicional Voluntario

| Req      | Detalle |
| :------- | :------ |
| Listados | 1. Búsqueda de usuarios por nickname => detalle muestra el perfil público con sus reseñas<br>2. Rankings de artistas, álbumes y canciones mejor puntuados y últimas reseñas en la página de inicio<br>3. Canciones mejor valoradas de cada artista, calculadas a partir de las reseñas |
| CUU/Epic | 1. Moderar: un moderador borra reseñas ajenas y suspende usuarios<br>2. Eliminar la propia cuenta |
| Otros    | 1. Aviso de sesión vencida<br>2. Deploy en Azure |

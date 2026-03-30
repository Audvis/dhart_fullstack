# Frontend Content

## Alcance

Incluye blog, paginas WordPress y lectura server-side de contenido CMS.

## Blog

### `getPostsServices(params)`

- Ruta: `GET /api/posts`

Query:

```json
{
  "search": "tarot",
  "categories": [4, 8],
  "tags": [2],
  "orderby": "date",
  "order": "desc",
  "page": 1,
  "per_page": 10
}
```

Response:

```json
[
  {
    "id": 501,
    "slug": "tirada-general",
    "date": "2026-03-20T00:00:00",
    "title": { "rendered": "Tirada general" },
    "excerpt": { "rendered": "<p>...</p>" },
    "content": { "rendered": "<p>...</p>" },
    "_embedded": {}
  }
]
```

### `getPostBySlugService(slug)`

- Ruta: `GET /api/posts/:slug`

Response:

```json
{
  "id": 501,
  "slug": "tirada-general",
  "title": { "rendered": "Tirada general" },
  "content": { "rendered": "<p>...</p>" },
  "_embedded": {}
}
```

## Pages server-side

### `getPageBySlugServer(slug)`

- Fuente: WordPress server-side
- No expone ruta cliente propia

Response:

```json
{
  "id": 88,
  "slug": "about",
  "title": { "rendered": "About" },
  "content": { "rendered": "<p>...</p>" }
}
```

### `getAllPageSlugs()`

Response:

```json
[
  { "slug": "about" },
  { "slug": "contact" }
]
```

## Naturaleza de la capa

- `/api/posts*` proxya a WordPress con validacion de query y slug.
- `pages_server.ts` se usa desde server components y `generateMetadata`.

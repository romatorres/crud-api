# Backend: API de users

Backend em Express + TypeScript com SQLite nativo do Node. A API fica na porta `3001` e usa bcryptjs para armazenar senhas como hashes.

## Organização dos arquivos

```text
backend/src/
├── app.ts
├── index.ts
├── db.ts
├── controllers/
│   ├── create-user.controller.ts
│   └── users.controller.ts
├── routes/
│   └── users.routes.ts
└── utils/
    └── http.ts
```

- `app.ts`: cria a aplicação Express, configura CORS e JSON e registra `/health` e as rotas de users.
- `index.ts`: inicia o servidor HTTP. Mantê-lo separado permite importar a aplicação sem iniciar uma porta.
- `db.ts`: abre o arquivo SQLite, cria a tabela `users` quando necessário e adiciona `password_hash` a uma tabela existente que ainda não tenha essa coluna.
- `routes/users.routes.ts`: associa cada método e caminho HTTP ao handler correspondente.
- `controllers/create-user.controller.ts`: valida os dados de cadastro, gera o hash bcrypt e insere o usuário.
- `controllers/users.controller.ts`: implementa listagem, busca, atualização de perfil e exclusão.
- `utils/http.ts`: compartilha a validação de IDs e o tratamento de erros HTTP entre handlers.

O arquivo de banco existente continua chamado `backend/pessoas.db` para manter o banco atual; isso não altera o nome da tabela nem as rotas da API.

## Banco e senhas

A tabela `users` usa os campos `id`, `nome`, `telefone`, `email` e `password_hash`. O hash é criado com bcryptjs e 12 rounds. O campo `senha` só é recebido no cadastro; o valor original e o hash nunca são incluídos nas respostas da API.

A coluna `password_hash` aceita `NULL` para permitir que registros já existentes continuem válidos após a atualização do schema. Novos cadastros feitos por `POST /users` exigem uma senha e sempre armazenam o hash.

## Rotas

| Método | Rota | Corpo | Resultado |
|---|---|---|---|
| `GET` | `/health` | — | Estado da API e do banco |
| `GET` | `/users` | — | Lista de usuários sem hashes |
| `GET` | `/users/:id` | — | Um usuário; `400` para ID inválido e `404` se não existir |
| `POST` | `/users` | `{ "nome": "...", "telefone": "...", "email": "...", "senha": "..." }` | `201` com os dados públicos; `400` para campos inválidos e `409` para e-mail duplicado |
| `PUT` | `/users/:id` | `{ "nome": "...", "telefone": "...", "email": "..." }` | Atualiza os dados de perfil; `400`, `404` ou `409` em caso de erro |
| `DELETE` | `/users/:id` | — | `204` sem corpo; `400` para ID inválido e `404` se não existir |

Erros da API são retornados como JSON no formato `{ "erro": "mensagem" }`. Os handlers de leitura selecionam explicitamente os campos públicos, portanto `password_hash` não é retornado.

Exemplo de cadastro:

```javascript
const resposta = await fetch("http://localhost:3001/users", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    nome: "Roma",
    telefone: "71999999999",
    email: "roma@teste.com",
    senha: "uma-senha",
  }),
});

console.log(resposta.status, await resposta.json());
```

## Executar localmente

Requer Node.js 22 ou superior. A partir da pasta `backend`:

```bash
npm run db:create
npm run dev
```

`db:create` inicializa o schema sem iniciar o servidor. `dev` inicia o servidor e observa alterações nos arquivos. O SQLite nativo pode exibir um aviso de funcionalidade experimental do Node.

As dependências principais são `express`, `cors` e `bcryptjs`; TypeScript e `tsx` são usados no desenvolvimento. O CORS está configurado para `http://localhost:5173`.

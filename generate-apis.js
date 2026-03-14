const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'backend', 'src', 'api');

const createEntity = (name, schema) => {
  const dirPath = path.join(srcDir, name);
  fs.mkdirSync(path.join(dirPath, 'controllers'), { recursive: true });
  fs.mkdirSync(path.join(dirPath, 'routes'), { recursive: true });
  fs.mkdirSync(path.join(dirPath, 'services'), { recursive: true });
  fs.mkdirSync(path.join(dirPath, 'content-types', name), { recursive: true });

  const tsContent = `import { factories } from '@strapi/strapi';\nexport default factories.createCoreX('api::${name}.${name}');\n`;

  fs.writeFileSync(path.join(dirPath, 'controllers', `${name}.ts`), tsContent.replace('createCoreX', 'createCoreController'));
  fs.writeFileSync(path.join(dirPath, 'routes', `${name}.ts`), tsContent.replace('createCoreX', 'createCoreRouter'));
  fs.writeFileSync(path.join(dirPath, 'services', `${name}.ts`), tsContent.replace('createCoreX', 'createCoreService'));
  fs.writeFileSync(path.join(dirPath, 'content-types', name, 'schema.json'), JSON.stringify(schema, null, 2));
};

const schemas = {
  'source': {
    "kind": "collectionType",
    "collectionName": "sources",
    "info": { "singularName": "source", "pluralName": "sources", "displayName": "Source" },
    "options": { "draftAndPublish": false },
    "attributes": {
      "name": { "type": "string", "required": true },
      "url": { "type": "string", "required": true },
      "articleSelector": { "type": "string", "default": "h2 a" },
      "user": { "type": "relation", "relation": "manyToOne", "target": "plugin::users-permissions.user", "inversedBy": "sources" }
    }
  },
  'symbol': {
    "kind": "collectionType",
    "collectionName": "symbols",
    "info": { "singularName": "symbol", "pluralName": "symbols", "displayName": "Symbol" },
    "options": { "draftAndPublish": false },
    "attributes": {
      "ticker": { "type": "string", "required": true, "unique": true },
      "name": { "type": "string" }
    }
  },
  'watch-list': {
    "kind": "collectionType",
    "collectionName": "watch_lists",
    "info": { "singularName": "watch-list", "pluralName": "watch-lists", "displayName": "WatchList" },
    "options": { "draftAndPublish": false },
    "attributes": {
      "name": { "type": "string", "required": true },
      "symbols": { "type": "relation", "relation": "manyToMany", "target": "api::symbol.symbol" },
      "user": { "type": "relation", "relation": "manyToOne", "target": "plugin::users-permissions.user" }
    }
  },
  'article': {
    "kind": "collectionType",
    "collectionName": "articles",
    "info": { "singularName": "article", "pluralName": "articles", "displayName": "Article" },
    "options": { "draftAndPublish": false },
    "attributes": {
      "title": { "type": "string", "required": true },
      "url": { "type": "string", "required": true, "unique": true },
      "publishedAt": { "type": "datetime" },
      "source": { "type": "relation", "relation": "manyToOne", "target": "api::source.source" },
      "symbols": { "type": "relation", "relation": "manyToMany", "target": "api::symbol.symbol" }
    }
  }
};

Object.entries(schemas).forEach(([name, schema]) => createEntity(name, schema));
console.log('Entities created');

export const DEFAULT_TECH_CATEGORIES = [
    "Frontend",
    "Backend",
    "Database & Storage",
    "Mobile",
    "UI/UX",
    "DevOps & Tools",
];

const FRONTEND_ICONS = new Set(["11ty","alpinejs","amp","angular","angular17","antd","astro","babel","backbonejs","baseui","blueprintjs","bootstrap4","bootstrap5","brunch","bulmaui","chakraui","css3","docusaurus","dojo","elementui","eleventy","ember","esbuild","fabricjs","framer","gatsby","gridsome","gruntjs","gsap","gsap2","gulp","headlessui","hexo","html5","hugo","i18next","jamstack","jekyll","jquery","js","knockoutjs","less","lit","liveblocks","lodash","marionette","materialui","mobx","motion","naiveui","nextjs","nextjs2","ngrx","nuxtjs","p5js","pandacss","parcel","pinia","pixijs","playwright","postcss","preact","primeng","protractor","puppeteer","pwa","quasar","qwik","radixui","react","reactbootstrap","reactquery","reactrouter","redux","reduxsaga","remix","rollup","sass","selenium","semanticui","shadcnui","solidjs","stenciljs","stimulus","storybook","styledcomponents","stylelint","stylus","svelte","sveltejs","swiper","tailwindcss","tanstack","tanstack2","threejs","turbo","turborepo","typescript","unjs","veevalidate","vite2","vitejs","vitest","vuejs","vuestorefront","vuetify","waku","webassembly","webflow","webgl","webgpu","webpack","zod","zustand"]);

const DATABASE_STORAGE_ICONS = new Set(["airtable","appwrite","cassandradb","clickhouse","cloudinary","cockroachdb","convex","drizzle","elastic","faunadb","firestore","hibernate","mariadb","mongock","mongodb","mongoose","mysql","neo4j","neon","nhibernate","oracle","pocketbase","postgresql","prisma","ravendb","redis","rocksdb","sequelize","snowflake","sqlalchemy","sqlite","supabase","surrealdb","tigerbeetle","typeorm","vitess","yugabytedb"]);

const BACKEND_ICONS = new Set(["analytics","auth0","bunjs","cakephp","clerk","clojure","codeigniter","dbrx","deno","django","drupal","elixir","erlang","expressjs","fastapi","fastify","firebase","flask","go","grafbase","graphql","haskell","hono","java","jetty","json","kafka","laravel","llamaindex","microsoft","modx","moleculer","moodle","nats","nestjs","nim","nitro","nodejs","nodejs2","nodered","oauth","ocaml","ory","passport","payload","perl","phalcon","phoenix","photonengine","php","processwire","pugjs","python","quarkus","rabbitmq","rails","redwoodjs","resend","ruby","rust","rwkv","sanity","scala","shopware","socketio","spark","spicedb","spring","strapi","stripe","sulu","symfony","tinyhttp","tomcat","trpc","twilio","typo3","unstructured","uwsgi","vapor","vertx","woocommerce","wordpress","xml","yii"]);

const MOBILE_ICONS = new Set(["android","capacitor","dart","expo","flutter","flutterflow","ionic","kotlin","reactnative","reactnavigation","realm","strada","swift","titaniumsdk","xamarin","xcode"]);

const UIUX_ICONS = new Set(["adobe","adobefirefly","adobeicon","adobeillustrator","ae","affinity","affinitydesigner","affinityphoto","affinitypublisher","animaapp","axure","canva","figma","invision","lightroom","lunacy","miro","photoshop","premierepro","sketch","sketch2","xd"]);

export const inferTechCategory = (iconSlug = "") => {
    const clean = iconSlug.trim().toLowerCase();
    if (UIUX_ICONS.has(clean)) return "UI/UX";
    if (MOBILE_ICONS.has(clean)) return "Mobile";
    if (DATABASE_STORAGE_ICONS.has(clean)) return "Database & Storage";
    if (FRONTEND_ICONS.has(clean)) return "Frontend";
    if (BACKEND_ICONS.has(clean)) return "Backend";
    return "DevOps & Tools";
};

import Parse from 'parse';

let initialized = false;

export function initParse() {
  if (initialized || typeof window === 'undefined') return;
  Parse.initialize(
    process.env.NEXT_PUBLIC_PARSE_APP_ID!,
    process.env.NEXT_PUBLIC_PARSE_JS_KEY!,
  );
  Parse.serverURL =
    process.env.NEXT_PUBLIC_PARSE_SERVER_URL ?? 'https://parseapi.back4app.com';
  initialized = true;
}

initParse();

export default Parse;

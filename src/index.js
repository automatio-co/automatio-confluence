import api, { route } from '@forge/api';
import { kvs } from '@forge/kvs';
import Resolver from '@forge/resolver';
import { createAutomatio } from './automatio.js';
import { toText } from './markdown.js';
import { createTasks, Problem } from './tasks.js';

const JSON_HEADERS = { Accept: 'application/json', 'Content-Type': 'application/json' };

/** `page` is `{ id, type }` as Confluence names what is open: a page or a blog post. */
const confluence = {
  async page({ id, type }) {
    const response = await api
      .asUser()
      .requestConfluence(
        type === 'blogpost'
          ? route`/wiki/api/v2/blogposts/${id}?body-format=atlas_doc_format`
          : route`/wiki/api/v2/pages/${id}?body-format=atlas_doc_format`
      );
    if (!response.ok) return null;
    const { title, body } = await response.json();
    const value = body?.atlas_doc_format?.value;
    return { title, text: value ? toText(JSON.parse(value)) : '' };
  },
  async comment({ id, type }, document) {
    const response = await api.asUser().requestConfluence(route`/wiki/api/v2/footer-comments`, {
      method: 'POST',
      headers: JSON_HEADERS,
      body: JSON.stringify({
        [type === 'blogpost' ? 'blogPostId' : 'pageId']: id,
        body: { representation: 'atlas_doc_format', value: JSON.stringify(document) },
      }),
    });
    return response.ok;
  },
};

const tasks = createTasks({ store: kvs, confluence, automatio: createAutomatio((url, options) => api.fetch(url, options)) });

/** An error that crosses to the panel loses its words, so a problem travels as an answer. */
async function answer(work) {
  try {
    return { ok: true, value: await work() };
  } catch (error) {
    if (!(error instanceof Problem)) {
      console.error('Unexpected error', error?.name);
      return { ok: false, problem: { message: 'Something went wrong. Try again in a moment.' } };
    }
    return { ok: false, problem: { message: error.message, url: error.url, connect: error.connect } };
  }
}

const definitions = new Resolver();
for (const name of ['open', 'connect', 'disconnect', 'start', 'retry', 'read', 'comment']) {
  definitions.define(name, ({ payload, context }) =>
    answer(() => {
      const { id, type } = context.extension.content;
      return tasks[name]({ accountId: context.accountId, page: { id: String(id), type } }, payload);
    })
  );
}
export const resolver = definitions.getDefinitions();

const HOW_TO_CONNECT = 'Open any Confluence page, press Ask Automatio under the title and connect the account there.';

/** Who is asking comes from the context only: the payload is written by a model. */
async function forRovo(work) {
  const { ok, value, problem } = await answer(work);
  if (ok) return value;
  return { error: problem.connect ? `${problem.message} ${HOW_TO_CONNECT}` : problem.message };
}
const caller = (context) => ({ accountId: context?.principal?.accountId ?? context?.accountId });
export const rovoStart = (payload, context) => forRovo(() => tasks.rovoStart(caller(context), payload));
export const rovoRead = (payload, context) => forRovo(() => tasks.rovoRead(caller(context), payload));

# Automatio for Confluence

Ask Automatio about the Confluence page that is open. You write the question or the job, and one press adds the text of the page to it. The answer comes back in the same place, and one more press adds it to the page as a comment.

Automatio is one AI agent for automation, coding and research, in one chat. You describe a job in plain words; the agent opens a real browser, does research, writes and runs code, and brings back the finished result.

You need an Automatio account of your own. It is free to start: 1,000 credits, no card. Paid plans start at $18 a month, see https://automatio.ai/pricing.

![The question and the text of the page](listing/1-new-1840x900.png)

![The answer as a comment](listing/3-comment-1840x900.png)

## Use it

1. Open a page or a blog post and press **Ask Automatio** under its title.
2. The first time: make an API key at https://automatio.ai/integrations?tab=api-keys with "Agent runs" ticked and a spending limit, and paste it.
3. Write what you want to know, for example "Is this page still right today?". Press **Add the text of this page** when the agent needs it, then **Start**.
4. Close it if you want. When you come back, read the result, add it as a comment, ask for more, or open it in Automatio.

In Rovo, a custom agent can use the tools "Start an Automatio task" and "Read an Automatio task". They run on the key of the person who asks.

## Who sees what

- Each person has a key of their own. It is kept in Forge's encrypted secret storage and is never shown again, not even to its owner.
- Everybody who can open the page sees that a task runs, how it ended and the first 200 characters of its words.
- The result, the link to it and what it cost are shown only to the person who started the task, until they add the result as a comment.
- To show a colleague the current status, the app asks Automatio with the key of the person who started the task. It takes the status and nothing else.
- Sent to Automatio: the words in the field, when Start is pressed. The text of the page is among them only after "Add the text of this page". Attachments and comments are not sent.

## How it is built

A Forge app: a UI Kit item under the title, one resolver, two actions for Rovo, no server of our own.

A task takes minutes and a Forge call may take 25 seconds, so no call waits for a task: the open window asks for the status every five seconds. The start is written down before it is sent, with the idempotency key that Automatio knows it by. When no answer comes, "Ask again" sends the same start, and Automatio answers with the task that is already there.

## Test

```
npm install
npm test
npm run lint
```

The tests run against stand-ins for Automatio, Forge storage and Confluence, without a network. `forge lint` needs Node 24.22.1 or newer, or 22.23.4 or newer on version 22, and an Atlassian account.

## Help

Docs: https://automatio.ai/api-docs. Support: support@automatio.ai. Privacy: https://automatio.ai/privacy. Terms: https://automatio.ai/terms-of-service.

MIT licence.

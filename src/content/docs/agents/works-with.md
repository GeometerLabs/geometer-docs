---
title: "What Geometer works with"
description: "The agent frameworks, tool protocols and AI models that Geometer can check today, and the limits of each."
---

Use this page to see if Geometer can check your agent. Find your framework in the first table. If it is not there, read about [agents with their own Docker image](#own-image).

## How to read this page {#how}

Each row has one of three words:

- **Supported.** We checked an agent of this kind from start to finish.
- **Partial.** A part of it works. The details say what is missing.
- **Not yet.** Nothing is built for it.

"Supported" does not mean that every agent of this kind works. If yours does not, please tell us at [hello@geometer.dev](mailto:hello@geometer.dev).

## Agent frameworks {#frameworks}

A framework is the kit that a developer builds an agent with.

| Framework | Language | Status | Tested with |
| --- | --- | --- | --- |
| OpenAI Agents SDK | Python | Supported | One version |
| OpenAI Agents SDK | TypeScript | Supported | 0.21.0 |
| LangGraph and LangChain | Python | Supported | langgraph 1.2.18 |
| LangGraph.js and LangChain.js | TypeScript | Supported | langgraph 1.5.3, core 1.3.1 |
| Claude Agent SDK | Python | Supported | 0.2.174 |
| Claude Agent SDK | TypeScript | Supported, with limits | 0.3.312 |
| Google ADK | Python | Supported | 2.13.0 |
| Google ADK | TypeScript | Supported | 2.3.0 |
| Vercel AI SDK | TypeScript | Supported | ai 5 |
| Mastra | TypeScript | Supported | One version |
| Pydantic AI | Python | Supported | 2.63.0 |
| CrewAI | Python | Supported | 1.15.32 |
| Strands Agents | Python | Supported | 1.62.0 |
| LlamaIndex agents | Python | Supported | core 0.14.25 |
| Hugging Face smolagents | Python | Supported | 1.26.0 |
| Agno | Python | Supported | 3.1.11 |
| Microsoft Agent Framework | Python | Supported | 1.23.0 |
| Microsoft AutoGen | Python | Supported | agentchat 0.7.5 |
| Haystack agents | Python | Supported | 3.4.1 |
| Temporal | Python | Supported | One public refund agent |
| Agents in the tau-bench style | Python | Supported, with limits | The airline part of tau2-bench |
| Spring AI, Semantic Kernel, and agents in Go | Java, .NET, Go | Not yet | |

With a supported framework, Geometer sees each call that your agent makes to a tool. It can hold the call or lose the answer on purpose, and then it shows what your agent does next.

Other versions of these frameworks run too, and the report says that we did not test them.

<details>
<summary>How it works, and the limits of each framework</summary>

Geometer builds a Docker image from your project and puts a hook into the framework's own way of calling a tool. It uses your prompt and your pinned packages. Tools that a provider runs on its own servers are listed as not observed.

**Python**

- **OpenAI Agents SDK.** The effect of a tool that changes only local state stays "unconfirmed".
- **LangGraph and LangChain.** `create_react_agent`, `create_agent` and a `ToolNode` all go through the same hook. A tool that raises follows your own `handle_tool_errors` setting. An agent that is built inside a function is not found.
- **Claude Agent SDK.** The custom tools of in-process servers are seen (`@tool` and `create_sdk_mcp_server`). The SDK starts Claude Code, so Geometer switches the built-in tools and the settings files of Claude Code off for the check, unless your options choose a set. Those tools run outside your process and are not observed.
- **Google ADK.** Function tools are seen through the ADK's plugin callbacks. Agents from YAML files, live audio and video agents, and tools on Google's servers are not covered.
- **Pydantic AI.** Function tools and toolsets are seen through `wrap_tool_execute`, with `openai:`, `anthropic:` and `google:` models. Older versions without this hook run, and their tools are not observed. An exception from a tool ends the run unless your code handles it.
- **CrewAI.** `BaseTool` classes, `@tool` functions and crews with `@CrewBase` are seen. CrewAI repeats a failed tool itself, and Geometer leaves that as it is. The text of a task goes to the crew's input named `task`, `request`, `query`, `prompt`, `input`, `question`, `message`, `instruction` or `topic`, or to the only placeholder of the crew. Crew flows, and projects with several crews, run through the first crew only.
- **Strands Agents.** Geometer answers Amazon Bedrock, which is the default model of Strands. The other model providers read the same address settings, but we did not run them. Streaming in both directions and swarms run through the first agent only.
- **LlamaIndex agents.** `FunctionAgent`, `ReActAgent`, `AgentWorkflow` and query engine tools are seen. An agent that is built inside a function is not found.
- **smolagents.** Tools of `ToolCallingAgent` and `CodeAgent` are seen, also when the agent's own code calls them. `ToolCallingAgent` runs its calls one after the other during a check. Hugging Face's own inference models are not redirected.
- **Agno.** Functions and toolkits are seen. A failed call is Agno's own failed result. Teams and workflows run through their first agent only.
- **Microsoft Agent Framework.** `FunctionTool` and `@tool` functions are seen. Foundry, Copilot Studio, hosted agents and Semantic Kernel plugins are not covered.
- **Microsoft AutoGen.** Tools of `AssistantAgent` are seen. The agent reaches a second tool only if your project allows more than one round (`max_tool_iterations`). AG2 (`ConversableAgent`) is not covered.
- **Haystack agents.** `Tool` objects and `@tool` functions are seen, in an `Agent` or a `ToolInvoker`. Pipeline components that are not tools are not seen.
- **Temporal.** Geometer starts a Temporal development server and a worker, and runs the entry workflow once. Each attempt of an activity is seen, held, failed, or run with a lost answer, and Temporal then repeats it. Tested with `temporal-ai-agent-memory-state-stripe`, where the rule "at most one refund" held in every run. Only top-level activity functions count as tools. A workflow that waits for a signal gets one signal that Geometer chooses. Child workflows, local activities, and a worker that stops in the middle of an activity are not covered. The server's own history is not reset between runs. A project with its own Dockerfile and Compose file for the worker runs without a hook.
- **Tau-bench style.** Geometer finds tool kits with `@is_tool` methods and the program that runs an agent against a simulated user. It runs that program once for each domain and reads the kit's own database after each call. A repeat is reported as "held (inferred)", never as confirmed. The model and the user are stand-ins, so the run shows how the tools behave under faults, not if a model solves the task.

**TypeScript**

The hook needs Node 18.19 or newer. Your own prompt and start command are used. What a tool changes inside the process is not confirmed. Except for Mastra, we tested each one on a small refund agent that we wrote for this purpose.

- **Mastra.** Tools that are built for each request, provider tools and workflow steps are not observed.
- **OpenAI Agents SDK.** Each tool made with `tool({ execute })` is seen.
- **Vercel AI SDK.** Each function tool for `generateText`, `streamText` or an agent class is seen. Tools without `execute`, and tools that a `prepareStep` callback adds, are not observed. A tool with partial results runs to its last result. A web server such as Next.js or Express is not run as a task. A public example for `ai` 4 did not start under Node 22 by itself, so we did not check it.
- **LangGraph.js and LangChain.js.** Tools made with `tool(fn, { name })`, `DynamicTool` and `DynamicStructuredTool` are seen. A class that extends `StructuredTool` is not seen, and a graph on `langgraphjs dev` is not run.
- **Google ADK.** Each `new FunctionTool({ execute })` under `LlmAgent` is seen. `adk web` is not run.
- **Claude Agent SDK.** Your custom tools are seen, with the built-in tools switched off (`tools: []`). The built-in tools of Claude Code run in a separate process and are not seen. If they stay on, one run can grow above the 512 MB that a check can keep. The check then says that it could not run.

</details>

## Tool protocols {#protocols}

A protocol is the way an agent talks to its tools, such as a payment service or a database.

| Protocol | Status | What you can expect |
| --- | --- | --- |
| Web requests (HTTP) | Supported | Simulated tools answer your agent. Stripe and Adyen are ready-made |
| MCP over HTTP | Supported | Simulated tools answer the tool list and each call |
| MCP over standard input (stdio) | Supported | Your server runs inside the sandbox, and each call is seen |
| MCP that starts with `npx` or `uvx` | Partial | The package is installed once and then runs without a network |
| Postgres | Supported | Queries are read, and the database is reset between runs |

<details>
<summary>The details and limits of each protocol</summary>

- **Web requests.** Geometer can hold a call, lose an answer or a request, and keep a record of each effect. A service with a fixed address is reached through a certificate that is made on your computer. HTTP/2 and mail protocols are not simulated. The simulated Stripe (`api.stripe.com`) and Adyen (`checkout-test.adyen.com`) follow the public documents of each provider, with their rules for repeated requests. Adyen's refunds settle later, as in real life.
- **MCP over HTTP.** Servers that need a credential, or that live outside the simulated tools, are not started. A simulated Stripe answers for `mcp.stripe.com` and keeps its refunds in the same records as the web requests. The tools for Adyen come from its public documents, at the stand-in address `mcp.adyen.com`. This does not say that Adyen offers such a server.
- **MCP over stdio.** This works in the images that Geometer builds, for a configuration in a JSON file, and for an image that you wrote. For your own image, Geometer adds a thin layer and removes it after the check. Your files do not change. The image needs `python3` or `node`, and the configuration must be a JSON file inside the build context. A server that is declared in source code is listed, and its calls are not observed. What a server does to files or databases is seen as a call, not as an effect.
- **MCP with `npx` or `uvx`.** Registry, git and `https` packages are installed while the image is built, and the version and hash are recorded. A server that needs a credential for a simulated provider gets a marked placeholder. Tested with `@stripe/mcp` 0.3.3 and `server-memory`: both started without a network, and a lost answer was played. We reached no result about repeated refunds with either one. The path for git packages was not run live. `docker run` commands are refused with a reason.

</details>

## AI models {#models}

During a check, a stand-in answers in place of your AI model. No request goes to a model provider. So a check shows how your application behaves, not how good a model is.

| Interface | Status |
| --- | --- |
| OpenAI chat completions and Responses | Supported |
| Anthropic Messages | Supported |
| Amazon Bedrock Converse | Supported |
| Google Gemini `generateContent` | Partial |

You can also see what changes when your agent gets a new model. [Connect an AI model](/agents/choose-a-model/) shows how.

<details>
<summary>The details and limits of each interface</summary>

- **OpenAI.** Whole answers and streams, tool calls, and answers in the shape that the request asks for. A client that keeps its conversation on the server and sends `previous_response_id` is followed.
- **Anthropic Messages.** Whole or streamed answers, with `tool_use` paired to `tool_result`. The report says that no Claude model was asked. A client that ignores the address setting is reached only through the certificate, and only over HTTP/1.1.
- **Amazon Bedrock.** `Converse` and `ConverseStream`, whole or as a binary event stream. Any request signature is accepted. `InvokeModel`, the agent and knowledge base runtimes and speech are not answered.
- **Google Gemini.** Whole or streamed answers, with function calls. The JavaScript and Python clients read `GOOGLE_GEMINI_BASE_URL`, and the generated images set it. Vertex AI works when the client reads `GOOGLE_VERTEX_BASE_URL`, but its SDK still asks for Google credentials unless you pass an API key. A plain `google-genai` agent in your own image has not run from start to finish yet. The Live API is not answered.

</details>

## An agent with its own Docker image {#own-image}

An agent with its own Dockerfile or Compose file runs as it is, in any language and with any framework. Geometer sees its model calls, its web requests and its MCP calls. It does not see a tool that is only a function inside the program.

## Related pages {#see-also}

- [Connect Guard to the tools you have](/agents/integrations/)
- [Limits of this release](/agents/alpha-limits/)
- [Check your agent](/agents/check-your-agent/)

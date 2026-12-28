---
title: 'From Babysitting AI to Orchestrating Agents: How AI Coding Workflows Evolved from 2025 to 2026'
description: 'We went from approving every terminal command and reviewing implementation plans to YOLO mode, Ralph loops, and agent swarms. Here’s what changed, what actually works, and when you should use each approach.'
date: '2026-12-07'
tags:
  - Artificial Intelligence
  - Software Engineering
  - Programming
  - Productivity
  - Software Development
featured: false
draft: false
image:
  src: '/images/blog/from-babysitting-ai-to-orchestrating-agents-how-ai-coding-workflows-evolved-from-2025-to-2026-cover.jpg'
  alt: 'Cover graphic about AI coding workflows evolving from supervised babysitting to orchestrating autonomous agents'
---

Remember when using an AI coding agent meant sitting in front of your screen, approving every terminal command, reviewing every file modification, and constantly reminding it what you had discussed 20 minutes ago?

Things have changed. Quite a lot, actually.

AI-assisted development has evolved at an incredible pace. Over the last two years, we’ve gone from treating AI as an assistant that needs constant supervision to experimenting with autonomous agents capable of executing entire development workflows.

In 2025, much of our attention was focused on how to control AI agents.

In 2026, the conversation has increasingly shifted towards how much autonomy we can give them, how to make them self-correct, and how to orchestrate multiple agents.

YOLO mode, Ralph Wiggum loops, and multi-agent swarms are becoming familiar concepts in the developer community.

But does more autonomy actually translate into better software?

Let’s look at how these workflows evolved.

The categories below are my classification of common approaches, not an official industry taxonomy. These strategies overlap, and the most effective workflows often combine them.

## 2025: The Era of Supervised AI Development

AI coding agents were already capable of doing substantial development work. However, developers were still figuring out how to work with them efficiently.

The biggest challenges were context limitations, unpredictable changes, unnecessary tool calls, and the possibility of an agent making mistakes that were difficult to catch.

I would broadly classify the approaches into three categories.

### Type A: Micro-manage Everything

This was probably the most cautious approach.

You would give the agent a relatively small task and supervise almost everything it did.

Want it to search the web? Approve.

Want it to execute a terminal command? Approve.

Want it to install a package or modify a configuration file? Approve.

You would inspect its approach, monitor its progress, and intervene whenever it started heading in the wrong direction.

Another common practice was frequently resetting conversations. Once the context window started getting full, developers would open a new chat, provide the necessary context again, and continue working.

Essentially, you were the project manager, security officer, and QA engineer for an AI doing the actual coding.

**What worked:** Maximum visibility, greater control over potentially destructive operations, and opportunities to catch mistakes early.

**What didn’t:** Constant interruptions, wasted time, and the developer becoming a bottleneck.

**Use it when:** Working with unfamiliar repositories, production infrastructure, sensitive configurations, or operations where mistakes could have serious consequences.

**Avoid it when:** Performing routine development tasks where the agent has sufficient context and its actions can be safely constrained. Approving every harmless command isn’t necessarily responsible engineering. Sometimes it’s just micromanagement.

### Type B: Plan First, Execute Later

This was a significant improvement.

Instead of asking the agent to immediately start writing code, you would first ask it to investigate the codebase and prepare an implementation plan.

The workflow was relatively straightforward:

1. Describe the feature or problem.
2. Ask the agent to enter Plan mode.
3. Review the proposed implementation.
4. Request amendments if necessary.
5. Approve the plan and let the agent execute it.
6. Review the changes and run tests.

The developer was no longer supervising every individual action. Instead, they were supervising the agent’s overall approach.

**What worked:** Better architectural alignment, fewer incorrect assumptions, and more control over complex implementations without constant interruptions.

**What didn’t:** Planning takes time, and a good-looking plan doesn’t guarantee a good implementation.

**Use it when:** Building medium-to-large features, making architectural changes, or modifying multiple interconnected components.

**Avoid it when:** Making straightforward changes such as fixing a small bug or modifying a UI label. You don’t need a 20-step implementation plan to change a button’s appearance.

### Type C: Spec-Driven Development (SDD)

This was where developers started changing their relationship with AI coding agents more fundamentally.

Instead of continuously instructing the agent through conversation, developers began defining requirements in structured specifications.

The idea was simple: describe what needs to be built, establish constraints and acceptance criteria, and let the agent implement the specification.

The developer shifts from directing every implementation step to defining what success looks like.

Unlike chat instructions, a specification can survive beyond a single conversation. The agent can refer back to it, and another developer or agent can use the same document later.

**What worked:** Reduced dependence on chat history, a shared source of truth, better traceability, and easier verification against requirements.

**What didn’t:** Writing detailed specifications takes effort. Poor requirements produce poor implementations, and specifications can become outdated as requirements evolve.

**Use it when:** Building larger features, implementing complex business logic, developing APIs, or working on projects where requirements need to remain understandable across development sessions.

**Avoid it when:** Exploring an idea that hasn’t taken shape yet. Writing a detailed specification for something that might change completely tomorrow is often wasted effort.

## 2026: The Rise of Autonomous AI Development

Things have become considerably more interesting.

The focus is no longer just on making agents follow instructions. Developers are increasingly experimenting with workflows in which agents execute tasks independently, repeatedly evaluate their own output, and even coordinate with other agents.

I’d classify these emerging approaches into three categories.

### Type A: YOLO Mode — Stop Asking, Start Building

We’ve all experienced permission fatigue.

You give an AI agent a task, and it starts working. A few seconds later, it asks permission to execute a command. You approve. Then it wants to read another file. Approve. It wants to run a test. Approve.

Before you know it, you’ve spent more time approving actions than actually developing software.

YOLO mode takes a different approach.

Give the agent the task, enable its unrestricted execution mode, and let it work.

No constant approval requests. No stopping after every command. The agent can explore the codebase, modify files, execute commands, and run tests without repeatedly asking for permission.

Essentially, you tell the agent what you want and let it figure out how to get there.

**What works:** Fewer interruptions, faster experimentation, and the ability to run longer autonomous development sessions.

**What doesn’t:** The agent can make destructive changes, introduce unnecessary modifications, or execute commands with unintended consequences. Unrestricted access also increases the impact of malicious instructions hidden in files or external content.

**Use it when:** Working with prototypes, disposable repositories, or isolated development environments with appropriately restricted permissions.

**Avoid it when:** The agent has unrestricted access to production infrastructure, sensitive credentials, personal files, or critical databases.

One important distinction: disabling permission prompts isn’t the same as providing a safe sandbox.

YOLO should mean you’ve accepted the risks because you’ve controlled the environment, not you’ve stopped thinking about security.

### Type B: Ralph Loops — Let the Agent Improve Its Own Work

This is arguably one of the most interesting developments in AI coding workflows.

The Ralph Wiggum technique, popularised by Geoffrey Huntley, approaches autonomous development differently.

Instead of expecting an agent to complete everything in one enormous session, you run it through repeated iterations.

The basic idea is to give an agent a task, let it work, evaluate the result, and repeat until a defined completion condition is satisfied.

A typical Ralph loop looks something like this:

1. Give the agent a specification or task list.
2. The agent selects one task and implements it.
3. It runs tests and checks the results.
4. It records its progress in persistent files and, where appropriate, commits its work.
5. The next iteration starts, often with a fresh context window.
6. The process continues until the completion criteria are met or a stopping condition is reached.

The interesting part is that the agent doesn’t need to remember every detail of the previous conversation.

Its progress lives in the actual codebase, task files, test results, and Git history.

The next iteration can inspect the current state and continue from there.

Imagine asking an agent to build a feature. The first iteration introduces a bug. The test suite catches it. The next iteration reads the failure, fixes the implementation, and runs the tests again.

The agent is effectively using feedback from its own work to improve the next attempt.

It isn’t necessarily a model having an endless conversation with itself. The real strength comes from repeated execution against external, verifiable feedback.

**What works:** Excellent for long-running tasks, avoids dependence on a single crowded context window, and enables autonomous iteration with measurable progress.

**What doesn’t:** Poor specifications can lead to repeated incorrect implementations. Loops can waste tokens, agents can get stuck repeating failed approaches, and insufficient tests can allow broken code to pass.

**Use it when:** Working on well-defined features, repetitive refactoring, test coverage improvements, mechanical migrations, or tasks where success can be objectively verified.

**Avoid it when:** Making architectural decisions, exploring ambiguous requirements, or working on tasks where success depends heavily on human judgement. You should also avoid loops without reliable tests and explicit stopping conditions.

Otherwise, you’re essentially paying an AI to repeatedly make the same mistake.

### Type C: Multi-Agent Systems and Swarms — Orchestrate, Don’t Just Delegate

Why should one AI agent do everything?

Imagine having multiple agents working together, each responsible for a specific part of the development process.

For example:

- **Architect Agent:** Investigates the codebase and proposes the technical approach.
- **Frontend Agent:** Implements UI components.
- **Backend Agent:** Develops APIs and business logic.
- **Testing Agent:** Creates test cases and validates behaviour.
- **Review Agent:** Reviews the implementation and identifies potential issues.

A coordinating agent distributes tasks, manages dependencies, collects results, and brings everything together.

Instead of waiting for one agent to complete a large task sequentially, independent tasks can be executed in parallel.

You can also assign different agents to the same problem but give them different responsibilities. One implements a feature while another independently reviews the design or explores alternative solutions.

The idea is to use multiple agents as a coordinated engineering team rather than treating each one as an isolated coding assistant.

**What works:** Parallel execution, specialised responsibilities, independent reviews, and the ability to explore multiple technical approaches simultaneously.

**What doesn’t:** Coordination overhead, conflicting changes, duplicated work, higher token consumption, and more complicated debugging.

More agents don’t automatically mean better results.

**Use it when:** Working on large features that can be decomposed into relatively independent tasks, multi-module projects, parallel testing, or situations where different technical approaches need to be explored.

**Avoid it when:** Working on simple bug fixes, tightly coupled changes, or tasks where every agent needs to continuously modify and understand the same files.

You don’t need five agents to change a validation rule. Sometimes a single capable agent will finish the task faster, cheaper, and with fewer integration problems.

## So, Which Strategy Should You Actually Use?

Here’s the interesting part: these approaches aren’t mutually exclusive.

In fact, the most effective workflow might combine several of them.

Consider building a relatively complex feature:

1. **Plan:** Use Plan mode to investigate the codebase, understand the requirements, and decide on the architecture.
2. **Specify:** Create a specification with clearly defined acceptance criteria.
3. **Orchestrate:** Use multiple agents to investigate independent parts of the implementation, develop components, or review the proposed approach.
4. **Execute:** Use Ralph loops to implement manageable tasks iteratively.
5. **Verify:** Run the complete test suite, review the resulting changes, and make the final engineering decisions yourself.

Run autonomous agents in appropriately isolated environments, with permissions and credentials restricted to what they actually need.

Notice something?

We’re not abandoning the strategies from 2025. We’re combining them with newer capabilities.

Plan mode still matters. Specifications still matter. Testing still matters.

What has changed is how much of the execution we’re willing to delegate.

## The Real Evolution: From Writing Code to Designing Workflows

I think the biggest change between 2025 and 2026 isn’t simply that AI models have become better at writing code.

It’s that we’ve started thinking differently about software development itself.

In 2025, developers were primarily figuring out how to get the best results from a coding assistant.

In 2026, we’re increasingly figuring out how to design systems in which coding agents can work autonomously, evaluate their own output, and collaborate with other agents.

The developer’s role is gradually shifting from writing every implementation detail to defining requirements, establishing constraints, designing feedback mechanisms, orchestrating execution, and verifying the outcome.

But there’s one thing I wouldn’t change, regardless of how autonomous these agents become:

Trust the process, but verify the output.

A hundred thousand lines of AI-generated code aren’t an achievement if nobody understands whether they work.

The best developer won’t necessarily be the person who knows how to spawn the most agents or write the most elaborate prompts.

It will be the person who knows when to use a single agent, when to introduce a feedback loop, when to orchestrate a swarm, and, most importantly, when to stop the AI and make the decision themselves.

We’re moving from being AI operators to becoming AI orchestrators.

And I suspect we’re still only scratching the surface.

What does your AI coding workflow look like in 2026?

Are you still reviewing every command, running YOLO mode, experimenting with Ralph loops, or coordinating multiple agents?

I’d be interested to hear which approach has actually improved your development productivity — and which ones have turned out to be more hype than substance.

Let’s discuss.

# IV Prep

[**Try the live Java editor →**](https://iv-prep.square-brace-7160.chatgpt.site/) · [Binary Search](https://iv-prep.square-brace-7160.chatgpt.site/#binary-search) · [Design a Parking Lot](https://iv-prep.square-brace-7160.chatgpt.site/#design-parking-lot)

IV Prep is a Java interview practice app. Write code, run it against test cases, and compare your approach with a worked solution. Notes and progress stay in your browser.

**Try it in 30 seconds**

1. Open the demo and click **Run tests**. The preloaded Two Sum example should pass all four cases.
2. Change `target - nums[i]` to `target + nums[i]` and run again. Click a failing case to compare the expected and actual outputs.
3. Use the reset arrow to restore the example or switch to **Your code** to start from the method signature. Running an example doesn't count toward your progress.

[![IV Prep showing Two Sum, an interactive array, the Java editor and all four cases passing](demo/workspace.png)](https://iv-prep.square-brace-7160.chatgpt.site/)

## Why I built IV Prep

Before a trip to India, I wanted to keep practicing for interviews even when Wi-Fi or mobile data was unreliable. I built the local version so I could download the tools and exercises ahead of time, then write Java, run tests and save my progress offline. I later added the browser demo so anyone could try it without setting up Docker.

## How it works

I built two ways to run the same [lesson catalog](problems). Both use the Java harness, starter code, hints and test inputs defined alongside each problem.

| | [Browser demo](demo) | Full local app |
|---|---|---|
| Editor | CodeMirror | Next.js, React, TypeScript and Monaco |
| Execution | javac and TeaVM in a Web Worker | Spring Boot and Piston in Docker |
| Coverage | 13 coding exercises, 51 cases, 2 self-reviews | 14 coding exercises, 53 cases, 1 self-review |
| Feedback | Inspect each input and compare outputs | Visible results plus pass status for hidden cases |

### Browser demo

The first run downloads about 8 MB of Java tooling from this site. A disposable worker compiles the edited code and executes it on the visitor's device. The page sends no Java submissions to a server. The **Stop** button terminates the worker. The demo also stops a run if compilation and execution take more than 15 seconds after initialization.

The [browser runner](demo/runner.js) batches cases into a single compilation. Each case calls the harness again with fresh input, so static fields can persist between cases. The harness imports `java.util.*`. Browser cases are inspectable practice examples. Use a recent browser with WebAssembly GC support. The browser runtime supports a subset of the Java standard library. **Print in Order** uses JVM threads, so it becomes a guided review online. **GC Roots and Reachability** is a written self-review in both versions.

To build and serve the demo with Node.js 24, npm and Python 3, run

```sh
cd demo
npm ci
npm run build
npm run preview
```

Open [the preview](http://127.0.0.1:4173/). The live demo uses the static files in `demo/dist`. A copy of the build is on the `gh-pages` branch. The [browser toolchain](https://github.com/live-codes/java) bundles OpenJDK javac and TeaVM. See [third-party notices and source details](https://iv-prep.square-brace-7160.chatgpt.site/java/THIRD-PARTY-NOTICES.md) and [frontend credits](https://iv-prep.square-brace-7160.chatgpt.site/credits.txt).

### Full local app

The [Next.js frontend](frontend) submits a problem ID and Java source to [the Spring Boot API](backend/src/main/java/com/ivprep/backend/controller/ExecutionController.java). The server loads the harness and expected results from disk. [PistonService](backend/src/main/java/com/ivprep/backend/service/PistonService.java) runs each case independently, checks the output, and distinguishes wrong answers, compilation errors, runtime failures and timeouts. Hidden-case inputs and outputs are excluded from the API response. The catalog is in this repository, so anyone with the source can read those tests.

This version requires JDK 17, Node.js, npm, Docker Compose and a Bash shell. The Piston container runs in privileged mode. Use it only with your own trusted code on a local machine. Keep all services bound to loopback.

On a new checkout, start Docker and install the Java runtime once. Wait for the Piston API to respond before the installation request.

```sh
docker compose pull piston
docker compose up -d piston
curl --retry 10 --retry-connrefused -fsS http://127.0.0.1:2000/api/v2/runtimes
curl -fsS http://127.0.0.1:2000/api/v2/packages \
  -H 'Content-Type: application/json' -d '{"language":"java","version":"15.0.2"}'
```

Then run `./start.sh` from the repository root. Open [IV Prep locally](http://127.0.0.1:3000/). Press Ctrl+C to stop the frontend and API. Stop the runner separately with `docker compose stop piston`. Keep the same host and port to retain browser progress.

## Verification

The browser checks use Python Playwright and Chromium in a fresh browser context.

```sh
python3 -m pip install playwright
python3 -m playwright install chromium

# With the static preview running
python3 demo/check.py

# With the full local app running
python3 tests/check_runner.py
python3 tests/check_browser.py
(cd backend && ./mvnw test)
(cd frontend && npm run lint && npm run build)
```

The demo check exercises all 51 cases, both reviews, a deliberately wrong answer, compiler and runtime errors, cancellation, saved work and mobile layout. Pass the deployed site URL as its first argument to check a live release. The local grader check covers all 53 cases, result redaction and submissions that pass only the visible examples.

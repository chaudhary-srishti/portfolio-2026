"use client";

import { useEffect, useRef, useState } from "react";
import { Chart2, Grid1, Flash } from "iconsax-react";

const EMAIL = "csrishti99@gmail.com";

export default function Home() {
    // The mailto: link is unreliable when no desktop mail client is registered,
    // so the email actions copy the address to the clipboard and confirm with a
    // transient banner instead.
    const [copied, setCopied] = useState(false);
    const copyTimer = useRef<number | null>(null);

    const copyEmail = async () => {
        try {
            await navigator.clipboard.writeText(EMAIL);
        } catch {
            // Fallback for browsers/contexts without the async clipboard API.
            const ta = document.createElement("textarea");
            ta.value = EMAIL;
            ta.style.position = "fixed";
            ta.style.opacity = "0";
            document.body.appendChild(ta);
            ta.select();
            try {
                document.execCommand("copy");
            } catch {
                /* clipboard unavailable; the banner still shows the address */
            }
            document.body.removeChild(ta);
        }

        setCopied(true);
        if (copyTimer.current) clearTimeout(copyTimer.current);
        copyTimer.current = window.setTimeout(() => setCopied(false), 2400);
    };

    useEffect(() => {
        return () => {
            if (copyTimer.current) clearTimeout(copyTimer.current);
        };
    }, []);

    useEffect(() => {
        // --- Tokenize every stream target into per-character spans ---
        function prepareStreams() {
            const targets = document.querySelectorAll<HTMLElement>(".stream-target");

            targets.forEach((target) => {
                if (target.dataset.prepared) return;

                const html = target.innerHTML;
                target.innerHTML = "";

                const tokens = html.split(/(<[^>]*>|\s+)/).filter(Boolean);

                tokens.forEach((token) => {
                    if (token.startsWith("<") && token.endsWith(">")) {
                        const tempDiv = document.createElement("div");
                        tempDiv.innerHTML = token;
                        while (tempDiv.firstChild) {
                            target.appendChild(tempDiv.firstChild);
                        }
                    } else if (token.trim() === "") {
                        const span = document.createElement("span");
                        span.textContent = token;
                        target.appendChild(span);
                    } else {
                        // innerHTML gives entity-encoded text (&amp;, &quot;, …) —
                        // decode before splitting into per-character tokens.
                        const decoder = document.createElement("div");
                        decoder.innerHTML = token;
                        const chars = (decoder.textContent || "").split("");
                        // Word wrapper keeps line-breaking at word boundaries; the
                        // per-character spans inside it never break mid-word.
                        const word = document.createElement("span");
                        word.className = "word";
                        chars.forEach((char) => {
                            const span = document.createElement("span");
                            span.className = "token";
                            span.textContent = char;
                            word.appendChild(span);
                        });
                        target.appendChild(word);
                    }
                });
                target.dataset.prepared = "true";
            });
        }

        // Text segment: revealed token by token, single blinking cursor.
        function executeStream(element: HTMLElement): Promise<void> {
            return new Promise((resolve) => {
                if (element.dataset.streaming || element.dataset.completed) {
                    resolve();
                    return;
                }
                element.dataset.streaming = "true";
                element.classList.add("stream-active");

                const tokens = Array.from(element.querySelectorAll(".token"));
                if (tokens.length === 0) {
                    element.classList.remove("stream-active");
                    resolve();
                    return;
                }

                const speedBase = parseInt(element.dataset.speed || "") || 20;
                const chunkSize = parseInt(element.dataset.chunkSize || "") || 1;
                let currentIndex = 0;

                function streamNext() {
                    if (currentIndex >= tokens.length) {
                        element.dataset.completed = "true";
                        element.dataset.streaming = "false";
                        element.classList.remove("stream-active");
                        resolve();
                        return;
                    }

                    for (let i = 0; i < chunkSize && currentIndex < tokens.length; i++) {
                        tokens[currentIndex].classList.add("revealed");
                        currentIndex++;
                    }

                    const variance = Math.random() * (speedBase * 0.5);
                    setTimeout(streamNext, speedBase + variance);
                }

                streamNext();
            });
        }

        function executeNumberStream(element: HTMLElement): Promise<void> {
            return new Promise((resolve) => {
                if (element.dataset.streaming || element.dataset.completed) {
                    resolve();
                    return;
                }
                element.dataset.streaming = "true";

                const target = parseInt(element.dataset.target || "0");
                let current = 0;
                const speed = 20;

                function updateNum() {
                    if (current >= target) {
                        element.textContent = target + "%";
                        element.dataset.completed = "true";
                        element.dataset.streaming = "false";
                        resolve();
                        return;
                    }
                    current += Math.floor(Math.random() * 5) + 1;
                    if (current > target) current = target;

                    element.textContent = (current < 10 ? "0" + current : current) + "%";
                    setTimeout(updateNum, speed);
                }
                updateNum();
            });
        }

        function animateBar(element: HTMLElement): Promise<void> {
            return new Promise((resolve) => {
                if (element.dataset.completed) {
                    resolve();
                    return;
                }
                const targetWidth = element.dataset.targetWidth || "0%";

                element.style.transition = "width 0.5s steps(10, end)";
                setTimeout(() => {
                    element.style.width = targetWidth;
                    element.dataset.completed = "true";
                    setTimeout(resolve, 600);
                }, 100);
            });
        }

        // Widget payload: mounts atomically, like a typed spec dispatched to a
        // renderer — it isn't typed out, it *renders*.
        function revealWidget(element: HTMLElement): Promise<void> {
            return new Promise((resolve) => {
                if (element.dataset.completed) {
                    resolve();
                    return;
                }
                element.dataset.completed = "true";
                // Force a layout so the transition runs even on same-frame reveals.
                void element.offsetWidth;
                element.classList.add("rendered");
                setTimeout(resolve, 380);
            });
        }

        const wait = (ms: number) =>
            new Promise<void>((resolve) => setTimeout(resolve, ms));

        // Type text into an element one character at a time, like a person
        // filling in the composer.
        function typeInto(el: HTMLElement, text: string): Promise<void> {
            return new Promise((resolve) => {
                let i = 0;
                function step() {
                    if (i > text.length) {
                        resolve();
                        return;
                    }
                    el.textContent = text.slice(0, i);
                    i += 1;
                    setTimeout(step, 30 + Math.random() * 45);
                }
                step();
            });
        }

        // Stream the fold-5 demo as a real chat exchange: type the question into
        // the composer, send it, let the assistant "think", then stream the
        // answer and mount the widget mid-response.
        async function runChatDemo(box: HTMLElement): Promise<void> {
            if (box.dataset.completed) {
                box.classList.add("rendered");
                return;
            }
            box.dataset.completed = "true";
            void box.offsetWidth;
            box.classList.add("rendered");

            const input = box.querySelector<HTMLElement>("[data-chat-input]");
            const send = box.querySelector<HTMLElement>("[data-chat-send]");
            const userMsg = box.querySelector<HTMLElement>("[data-chat-user]");
            const typing = box.querySelector<HTMLElement>("[data-chat-typing]");
            const botMsg = box.querySelector<HTMLElement>("[data-chat-bot]");
            const question = box.dataset.question || "";

            // 1 — a beat, then the question is typed into the composer.
            await wait(500);
            if (input) await typeInto(input, question);
            await wait(350);

            // 2 — send: the button depresses, the message leaves the composer.
            if (send) send.classList.add("active");
            await wait(150);
            if (send) send.classList.remove("active");
            box.classList.add("sent");
            if (input) input.textContent = "";
            if (userMsg) userMsg.classList.add("revealed");
            await wait(550);

            // 3 — the assistant thinks before answering.
            if (typing) typing.classList.add("revealed");
            await wait(1000);
            if (typing) typing.classList.remove("revealed");
            await wait(120);

            // 4 — the answer streams in, widget mounts mid-response.
            if (!botMsg) return;
            botMsg.classList.add("revealed");
            await wait(150);

            const parts = Array.from(
                botMsg.querySelectorAll<HTMLElement>(
                    ".stream-target, .stream-target-number, .bar-fill, .widget"
                )
            );
            for (const part of parts) {
                if (part.classList.contains("widget")) {
                    await revealWidget(part);
                    part
                        .querySelectorAll<HTMLElement>(".bar-fill, .stream-target-number")
                        .forEach((el) => {
                            if (el.closest(".widget") !== part) return;
                            if (el.classList.contains("bar-fill")) animateBar(el);
                            else executeNumberStream(el);
                        });
                } else if (part.classList.contains("stream-target")) {
                    await executeStream(part);
                } else if (part.classList.contains("stream-target-number")) {
                    if (part.closest(".widget")) continue;
                    await executeNumberStream(part);
                } else if (part.classList.contains("bar-fill")) {
                    if (part.closest(".widget")) continue;
                    await animateBar(part);
                }
            }
        }

        // Stream one block the way an LLM emits a response: strictly in
        // document order — text types, widgets mount, one cursor at a time.
        async function streamBlockSequentially(block: HTMLElement) {
            block.style.display = "";

            const parts = Array.from(
                block.querySelectorAll<HTMLElement>(
                    ".stream-target, .stream-target-number, .bar-fill, .widget"
                )
            );
            if (block.classList.contains("stream-target")) {
                parts.unshift(block);
            }

            for (const part of parts) {
                if (part.hasAttribute("data-chat-demo")) {
                    await runChatDemo(part);
                    continue;
                }
                // Everything inside the chat demo is choreographed by runChatDemo.
                if (part.closest("[data-chat-demo]")) continue;
                if (part.classList.contains("widget")) {
                    await revealWidget(part);
                    // A card's internal chart animations (bar fills, count-up numbers)
                    // run concurrently, not as blocking steps. Once the card mounts we
                    // kick them off and move on, so the text after the card starts
                    // streaming while the bars are still filling.
                    part
                        .querySelectorAll<HTMLElement>(".bar-fill, .stream-target-number")
                        .forEach((el) => {
                            if (el.closest(".widget") !== part) return; // owned by a nested card
                            if (el.classList.contains("bar-fill")) animateBar(el);
                            else executeNumberStream(el);
                        });
                } else if (part.classList.contains("stream-target")) {
                    await executeStream(part);
                } else if (part.classList.contains("stream-target-number")) {
                    // Already kicked off when its card mounted; don't block on it here.
                    if (part.closest(".widget")) continue;
                    await executeNumberStream(part);
                } else if (part.classList.contains("bar-fill")) {
                    if (part.closest(".widget")) continue;
                    await animateBar(part);
                }
            }
        }

        // Jump straight to a block's final state: all tokens revealed, widgets
        // mounted, numbers and bars at their targets. Used when the reader
        // outruns an animation, and wholesale under prefers-reduced-motion.
        function resolveBlockInstantly(block: HTMLElement) {
            block.style.display = "";

            const parts = Array.from(
                block.querySelectorAll<HTMLElement>(
                    ".stream-target, .stream-target-number, .bar-fill, .widget"
                )
            );
            if (block.classList.contains("stream-target")) {
                parts.unshift(block);
            }

            for (const part of parts) {
                if (part.classList.contains("widget")) {
                    part.classList.add("rendered");
                } else if (part.classList.contains("stream-target")) {
                    part
                        .querySelectorAll(".token")
                        .forEach((t) => t.classList.add("revealed"));
                    part.classList.remove("stream-active");
                } else if (part.classList.contains("stream-target-number")) {
                    part.textContent = (part.dataset.target || "0") + "%";
                } else if (part.classList.contains("bar-fill")) {
                    part.style.transition = "none";
                    part.style.width = part.dataset.targetWidth || "0%";
                }
                part.dataset.completed = "true";
            }

            // The chat demo's message wrappers aren't stream parts; reveal them so
            // the exchange shows its final state (question sent, answer rendered).
            block
                .querySelectorAll<HTMLElement>("[data-chat-user], [data-chat-bot]")
                .forEach((el) => el.classList.add("revealed"));
            const chatBox = block.querySelector<HTMLElement>("[data-chat-demo]");
            if (chatBox) chatBox.classList.add("sent");
            const chatInput = block.querySelector<HTMLElement>("[data-chat-input]");
            if (chatInput) chatInput.textContent = "";
        }

        // Reduced motion: no type-in at all, the resolved page renders at once.
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            const hero = document.getElementById("hero");
            if (hero) resolveBlockInstantly(hero);
            document
                .querySelectorAll<HTMLElement>("[data-stream-block]")
                .forEach((block) => resolveBlockInstantly(block));
            return;
        }

        prepareStreams();

        // Every fold below the hero is a pending response block; it doesn't
        // exist on the page until the reader scrolls to the end of the output.
        const queue: HTMLElement[] = Array.from(
            document.querySelectorAll<HTMLElement>("[data-stream-block]")
        );

        const sentinel = document.getElementById("stream-sentinel");
        let heroDone = false;
        let busy = false;
        let disposed = false;

        function sentinelInView() {
            if (!sentinel) return false;
            return sentinel.getBoundingClientRect().top <= window.innerHeight;
        }

        async function maybeStreamNext() {
            if (disposed || busy || !heroDone || queue.length === 0) return;
            if (!sentinelInView()) return;

            busy = true;
            const next = queue.shift()!;
            await streamBlockSequentially(next);
            busy = false;

            // The page just grew; if the reader is still at the end, keep going.
            maybeStreamNext();
        }

        // First fold streams on load.
        const heroTimeout = setTimeout(() => {
            const hero = document.getElementById("hero");
            if (!hero) return;
            streamBlockSequentially(hero).then(() => {
                heroDone = true;
                maybeStreamNext();
            });
        }, 500);

        const sentinelObserver = new IntersectionObserver(() => {
            maybeStreamNext();
        });
        if (sentinel) sentinelObserver.observe(sentinel);

        const onScroll = () => maybeStreamNext();
        window.addEventListener("scroll", onScroll, { passive: true });

        return () => {
            disposed = true;
            clearTimeout(heroTimeout);
            sentinelObserver.disconnect();
            window.removeEventListener("scroll", onScroll);
        };
    }, []);

    return (
        <>
            <div className="rotated-text text-micro">
                OUTPUT LOG // STREAMPARSER_SESSION // STATUS: STREAMING //
            </div>

            <main>
                {/* FOLD 1 — HERO (streams on load) */}
                <section id="hero">
                    <div className="text-micro stream-target" data-speed="8">
                        FRONT-END FOCUSED FULL-STACK ENGINEER · AI, MULTI-AGENT &amp; WORKFLOW INTERFACES
                    </div>

                    <div
                        className="text-hero stream-target"
                        data-chunk-size="3"
                        data-speed="30"
                        style={{ marginTop: "3vh", maxWidth: "24ch" }}
                    >
                        GENERATIVE UI IS STILL LABELED &quot;EXPERIMENTAL&quot; IN MOST
                        SDKS. I&apos;VE BEEN RUNNING IT IN PRODUCTION SINCE 2023.
                    </div>

                    <div className="notif-card widget" style={{ marginTop: "4vh" }}>
                        <div className="notif-card-head text-micro">
                            <span>WIDGET RENDERED</span>
                            <span>NOW</span>
                        </div>
                        <div className="text-micro">
                            STREAMPARSER · SHIPPED TO PRODUCTION, 2023
                        </div>
                    </div>

                    <div className="scroll-cue text-micro widget">SCROLL ↓</div>
                </section>

                {/* FOLD 2 — THESIS */}
                <section id="fold2" data-stream-block style={{ display: "none" }}>
                    <div className="text-micro stream-target" data-speed="8">
                        MOST &quot;AI PRODUCTS&quot; ARE A CHAT BOX WEARING A COSTUME.
                    </div>
                    <div
                        className="text-medium stream-target measure"
                        data-chunk-size="2"
                        data-speed="22"
                        style={{ marginTop: "4vh", maxWidth: "900px" }}
                    >
                        A model that can reason about your portfolio, your taxes, or your
                        CRM should be able to show you the answer, not describe it in a
                        wall of text.
                    </div>

                    <div
                        className="cell-row cell-row--3"
                        style={{ marginTop: "6vh", maxWidth: "760px" }}
                    >
                        <div className="cell widget">
                            <Chart2
                                className="cell-icon"
                                color="currentColor"
                                variant="Linear"
                                size={40}
                                aria-hidden="true"
                            />
                            <span className="text-micro">CHART</span>
                        </div>
                        <div className="cell widget">
                            <Grid1
                                className="cell-icon"
                                color="currentColor"
                                variant="Linear"
                                size={40}
                                aria-hidden="true"
                            />
                            <span className="text-micro">TABLE</span>
                        </div>
                        <div className="cell widget">
                            <Flash
                                className="cell-icon"
                                color="currentColor"
                                variant="Linear"
                                size={40}
                                aria-hidden="true"
                            />
                            <span className="text-micro">ACTION</span>
                        </div>
                    </div>
                </section>

                {/* FOLD 3 — THE PROBLEM */}
                <section id="fold3" data-stream-block style={{ display: "none" }}>
                    <div
                        className="text-large stream-target"
                        data-chunk-size="3"
                        data-speed="28"
                    >
                        IN 2023, THERE WAS NO PRODUCTION-READY FRAMEWORK FOR THIS.
                    </div>

                    <div
                        className="text-body stream-target measure"
                        data-chunk-size="3"
                        data-speed="10"
                        style={{ marginTop: "5vh" }}
                    >
                        There was no production-ready framework for this. The closest
                        official equivalent, Vercel&apos;s streamUI, launched labeled
                        experimental and remains paused today.
                    </div>

                    <div className="widget" style={{ marginTop: "5vh" }}>
                        <div className="text-micro" style={{ marginBottom: "0.75rem" }}>
                            THE CATEGORY NOW //
                        </div>
                        <div className="chip-row">
                            <span className="chip">VERCEL AI SDK</span>
                            <span className="chip">COPILOTKIT</span>
                            <span className="chip">ASSISTANT-UI</span>
                            <span className="chip">GOOGLE A2UI</span>
                        </div>
                    </div>

                    <div
                        className="text-micro stream-target"
                        data-speed="8"
                        style={{ marginTop: "6vh", marginBottom: "1rem" }}
                    >
                        WHAT HAD TO BE BUILT FROM SCRATCH INSTEAD //
                    </div>
                    <div className="cell-row">
                        <div className="cell widget">
                            <span className="text-micro">01</span>
                            <span className="text-body">CHARTS</span>
                        </div>
                        <div className="cell widget">
                            <span className="text-micro">02</span>
                            <span className="text-body">TABLES &amp; FORMS</span>
                        </div>
                        <div className="cell widget">
                            <span className="text-micro">03</span>
                            <span className="text-body">CRM ACTIONS</span>
                        </div>
                        <div className="cell widget">
                            <span className="text-micro">04</span>
                            <span className="text-body">DIAGRAMS &amp; DOCUMENTS</span>
                        </div>
                    </div>

                    <div className="widget" style={{ marginTop: "6vh" }}>
                        <div className="fig">
                            <div>
                                <span className="tok-chip">the</span>
                                <span className="tok-chip">market</span>
                                <span className="tok-chip">is</span>
                                <span className="tok-chip">up</span>
                                <span className="tok-chip">2.3</span>
                                <span className="tok-chip">%</span>
                                <span className="tok-chip">…</span>
                                <span style={{ margin: "0 0.75rem" }}>→</span>
                                <span className="text-micro">
                                    PLAIN TEXT ONLY. NO STRUCTURE. NO RENDER STEP.
                                </span>
                            </div>
                        </div>
                        <div className="fig-caption text-micro">
                            FIG. 1: A RAW TOKEN STREAM WITH NO STRUCTURE. IT CAN SPEAK, BUT
                            IT CAN&apos;T RENDER.
                        </div>
                    </div>

                    <div
                        className="text-body stream-target"
                        data-chunk-size="2"
                        data-speed="18"
                        style={{ marginTop: "6vh" }}
                    >
                        So I built the protocol myself, and shipped it.
                    </div>
                </section>

                {/* FOLD 4 — STREAMPARSER */}
                <section id="fold4" data-stream-block style={{ display: "none" }}>
                    <div
                        className="text-large stream-target"
                        data-chunk-size="3"
                        data-speed="28"
                        style={{ maxWidth: "24ch" }}
                    >
                        STREAMPARSER: A CUSTOM PROTOCOL, NOT A LIBRARY. TYPED UI, LIVE,
                        MID-RESPONSE.
                    </div>

                    <div
                        className="text-body stream-target measure"
                        data-chunk-size="3"
                        data-speed="10"
                        style={{ marginTop: "5vh" }}
                    >
                        StreamParser interleaves typed JSON widget specs directly inside
                        the LLM&apos;s token stream over WebSocket. A chart, a table, or an
                        action card can appear while the model is still talking, not
                        after.
                    </div>

                    <div className="compare-card widget" style={{ marginTop: "5vh" }}>
                        <div className="compare-row">
                            <span className="text-micro">TYPICAL TOOL CALL</span>
                            <span className="text-micro">REQUEST → RESPONSE → RENDER</span>
                        </div>
                        <div className="compare-row">
                            <span className="text-micro">STREAMPARSER</span>
                            <span className="text-micro">
                                TOKEN → DISPATCH → RENDER, MID-STREAM
                            </span>
                        </div>
                    </div>

                    <div className="cell-row" style={{ marginTop: "6vh" }}>
                        <div className="cell widget">
                            <span className="stat-num">2023</span>
                            <span className="text-micro">
                                SHIPPED TO PRODUCTION, WHILE VERCEL&apos;S CLOSEST EQUIVALENT
                                (STREAMUI) IS STILL LABELED EXPERIMENTAL TODAY
                            </span>
                        </div>
                        <div className="cell widget">
                            <span className="stat-num">30</span>
                            <span className="text-micro">
                                WIDGET TYPES IN PRODUCTION (THE ADVISOR PLATFORM)
                            </span>
                        </div>
                        <div className="cell widget">
                            <span className="stat-num">20+</span>
                            <span className="text-micro">
                                WIDGET TYPES (AN EARLIER ITERATION OF THE SAME ARCHITECTURE,
                                MOBILE)
                            </span>
                        </div>
                        <div className="cell widget">
                            <span className="stat-num">1</span>
                            <span className="text-micro">
                                PROTOCOL, SHARED ACROSS WEB AND MOBILE, BUILT WITHOUT A
                                FRAMEWORK
                            </span>
                        </div>
                    </div>

                    <div className="widget" style={{ marginTop: "6vh" }}>
                        <div className="fig">
                            <div className="flow">
                                <span className="flow-node">TOKEN STREAM</span>
                                <span>→</span>
                                <span className="flow-node">STREAMPARSER</span>
                                <span>→</span>
                                <span className="flow-node">TYPED DISPATCH</span>
                                <span>→</span>
                                <span className="flow-node">LIVE WIDGET RENDER</span>
                            </div>
                        </div>
                        <div className="fig-caption text-micro">
                            FIG. 2: TOKEN STREAM TO STREAMPARSER TO TYPED DISPATCH TO LIVE
                            WIDGET RENDER, WITHOUT WAITING FOR A COMPLETED TOOL CALL.
                        </div>
                    </div>

                    <div
                        className="text-micro stream-target measure"
                        data-chunk-size="3"
                        data-speed="6"
                        style={{ marginTop: "5vh" }}
                    >
                        SCOPE: PARSING, DISPATCH, AND RENDERING. MODEL CALLS LIVE IN A
                        SEPARATE BACKEND SERVICE.
                    </div>
                </section>

                {/* FOLD 5 — PROOF: LIVE DEMO */}
                <section id="fold5" data-stream-block style={{ display: "none" }}>
                    <div
                        className="text-medium stream-target"
                        data-chunk-size="2"
                        data-speed="30"
                    >
                        WATCH IT WORK.
                    </div>

                    <div
                        className="text-micro stream-target"
                        data-speed="8"
                        style={{ marginTop: "2vh" }}
                    >
                        EVERY FOLD ON THIS PAGE STREAMS THIS WAY. HERE IT IS SLOWED DOWN
                        AND LABELED: TOKEN ARRIVES → PARSER SEGMENTS → WIDGET DISPATCHED →
                        RENDERED.
                    </div>

                    <div
                        className="demo-box chat widget"
                        data-chat-demo
                        data-question="How is my portfolio allocated right now?"
                        style={{ marginTop: "5vh" }}
                    >
                        <div className="demo-header">
                            <span className="demo-title">AI Advisor</span>
                            <span className="demo-status text-micro">CONNECTED</span>
                        </div>

                        <div className="chat-thread">
                            {/* User message — appears once the question is "sent". */}
                            <div className="chat-msg chat-msg--user" data-chat-user>
                                <div className="chat-bubble">
                                    How is my portfolio allocated right now?
                                </div>
                            </div>

                            {/* Assistant slot — the answer bubble reserves the height; the
                                "thinking" dots overlay its top-left while it loads. */}
                            <div className="chat-assistant">
                            {/* Assistant answer — streams in with the widget mid-response. */}
                            <div className="chat-msg chat-msg--bot" data-chat-bot>
                                <div className="chat-bubble">
                                    <div className="chat-role text-micro">Assistant</div>
                                    <div className="demo-text stream-target" data-speed="16">
                                        Pulling your holdings… done. Your portfolio has drifted
                                        9.4% from target this quarter, driven mostly by
                                        concentrated tech gains. Here&apos;s where the allocation
                                        stands right now:
                                    </div>

                                    <div className="demo-card widget">
                                        <div className="demo-card-head text-micro">
                                            <span>WIDGET RENDERED</span>
                                            <span>NOW</span>
                                        </div>
                                        <div className="text-micro">
                                            PORTFOLIO ALLOCATION CHART · MID-RESPONSE
                                        </div>
                                        <div className="bar-row bar-row--slim">
                                            <div className="bar-label text-micro">US EQUITIES</div>
                                            <div className="bar-track">
                                                <div className="bar-fill" data-target-width="45%" />
                                                <div
                                                    className="bar-value text-micro stream-target-number"
                                                    data-target="45"
                                                >
                                                    00%
                                                </div>
                                            </div>
                                        </div>
                                        <div className="bar-row bar-row--slim">
                                            <div className="bar-label text-micro">INTL EQUITIES</div>
                                            <div className="bar-track">
                                                <div className="bar-fill" data-target-width="20%" />
                                                <div
                                                    className="bar-value text-micro stream-target-number"
                                                    data-target="20"
                                                >
                                                    00%
                                                </div>
                                            </div>
                                        </div>
                                        <div className="bar-row bar-row--slim">
                                            <div className="bar-label text-micro">BONDS</div>
                                            <div className="bar-track">
                                                <div className="bar-fill" data-target-width="25%" />
                                                <div
                                                    className="bar-value text-micro stream-target-number"
                                                    data-target="25"
                                                >
                                                    00%
                                                </div>
                                            </div>
                                        </div>
                                        <div className="bar-row bar-row--slim">
                                            <div className="bar-label text-micro">CASH</div>
                                            <div className="bar-track">
                                                <div className="bar-fill" data-target-width="10%" />
                                                <div
                                                    className="bar-value text-micro stream-target-number"
                                                    data-target="10"
                                                >
                                                    00%
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div
                                        className="demo-text stream-target"
                                        data-speed="16"
                                        style={{ marginTop: "0.25rem" }}
                                    >
                                        Note the chart rendered while this sentence was still
                                        streaming: the widget spec was parsed straight out of the
                                        live token stream and dispatched mid-response. No completed
                                        tool call, no page reload.
                                    </div>
                                </div>
                            </div>

                            {/* Thinking dots — overlay the answer slot; hidden once it fills. */}
                            <div className="chat-typing" data-chat-typing>
                                <span />
                                <span />
                                <span />
                            </div>
                            </div>
                        </div>

                        <div className="chat-inputbar">
                            <div className="chat-input">
                                <span className="chat-input-text" data-chat-input />
                                <span className="chat-caret" />
                            </div>
                            <button className="chat-send" data-chat-send aria-label="Send">
                                →
                            </button>
                        </div>
                    </div>
                </section>

                {/* FOLD 6 — SELECTED WORK */}
                <section id="fold6" data-stream-block style={{ display: "none" }}>
                    <div
                        className="text-large stream-target"
                        data-chunk-size="4"
                        data-speed="20"
                        style={{ marginBottom: "5vh" }}
                    >
                        SELECTED WORK //
                    </div>

                    <div className="work-grid">
                        <a
                            className="work-card widget"
                            href="https://www.rafa.ai/"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <div className="work-meta text-micro">
                                <span>SYS. 01</span>
                                <span>PRODUCTION</span>
                            </div>
                            <div className="text-body">B2B AI advisor workspace</div>
                            <div className="text-micro">NEXT.JS 16 · REACT 19 · GKE</div>
                            <div className="impact">
                                <span className="impact-num">+454%</span>
                                <span className="text-micro">
                                    USAGE GROWTH · DEPLOYED WHITE-LABEL TO ENTERPRISE CLIENTS,
                                    INCLUDING A NATIONAL RIA PLATFORM
                                </span>
                            </div>
                            <div className="text-micro work-tag-label">INTEGRATIONS //</div>
                            <div className="chip-row">
                                <span className="chip">STRIPE</span>
                                <span className="chip">PLAID</span>
                                <span className="chip">SALESFORCE</span>
                                <span className="chip">WEALTHBOX</span>
                                <span className="chip">BLACK DIAMOND</span>
                                <span className="chip">OKTA</span>
                            </div>
                            <div className="text-body">
                                Built the real-time AI chat renderer and design system, and
                                wrote nearly all of the integration logic end to end, from
                                the frontend proxy layer through the backend functions
                                handling custodian, CRM, and payment data.
                            </div>
                        </a>

                        <a
                            className="work-card widget"
                            href="https://www.rafa.ai/individual-investors"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <div className="work-meta text-micro">
                                <span>SYS. 02</span>
                                <span>CONSUMER APP</span>
                            </div>
                            <div className="text-body">
                                Mobile AI investment copilot · iOS + Android
                            </div>
                            <div className="text-micro">FLUTTER / DART</div>
                            <div className="impact">
                                <span className="impact-num">+50%</span>
                                <span className="text-micro">ORGANIC TRAFFIC</span>
                                <span className="impact-num">+15%</span>
                                <span className="text-micro">RETENTION</span>
                            </div>
                            <div className="text-micro work-tag-label">INTEGRATIONS //</div>
                            <div className="chip-row">
                                <span className="chip">PLAID</span>
                                <span className="chip">CRYPTO EXCHANGE OAUTH</span>
                            </div>
                            <div className="text-body">
                                Built the earlier streaming widget architecture and portfolio
                                aggregation that later carried into the advisor platform
                                above.
                            </div>
                        </a>

                        <div className="work-card widget">
                            <div className="work-meta text-micro">
                                <span>SYS. 03</span>
                                <span>EMBEDDED</span>
                            </div>
                            <div className="text-body">
                                Tax planning workspace embedded in a larger advisor platform
                            </div>
                            <div className="text-micro">NEXT.JS · MATHJS</div>
                            <div className="text-micro work-tag-label">INTEGRATION //</div>
                            <div className="chip-row">
                                <span className="chip">TAXSTATUS (IRS TRANSCRIPT DATA)</span>
                            </div>
                            <div className="text-body">
                                Built a tiered strategy generator that lets advisors evaluate
                                and re-project tax savings across dozens of strategies and
                                time horizons instantly, instead of modeling each scenario by
                                hand.
                            </div>
                        </div>

                        <a
                            className="work-card widget"
                            href="https://fin.link/"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <div className="work-meta text-micro">
                                <span>SYS. 04</span>
                                <span>WEB + API</span>
                            </div>
                            <div className="text-body">
                                Professional network and marketplace platform
                            </div>
                            <div className="text-micro">NEXT.JS + FASTAPI</div>
                            <div className="text-body">
                                Built the product end to end, frontend and backend: real-time
                                messaging, a social feed, and an M&amp;A marketplace connecting
                                advisors to buyers and sellers.
                            </div>
                        </a>
                    </div>
                </section>

                {/* FOLD 7 — ABOUT */}
                <section id="fold7" data-stream-block style={{ display: "none" }}>
                    <div
                        className="text-large stream-target"
                        data-chunk-size="3"
                        data-speed="28"
                    >
                        A BIT ABOUT HOW I GOT HERE.
                    </div>

                    <div
                        className="text-body stream-target measure"
                        data-chunk-size="3"
                        data-speed="10"
                        style={{ marginTop: "5vh" }}
                    >
                        I started by building a consumer web app, then extended into a
                        mobile investment copilot (still live on the App Store and Play
                        Store today), before carrying that same streaming-widget
                        architecture into a production B2B advisor platform, scaling it into
                        its core AI surface.
                    </div>

                    <div className="widget" style={{ marginTop: "5vh" }}>
                        <div className="text-micro" style={{ marginBottom: "0.75rem" }}>
                            HOW I WORK //
                        </div>
                        <div className="chip-row">
                            <span className="chip">UI-FOCUSED</span>
                            <span className="chip">PRAGMATIC PROBLEM-SOLVER</span>
                            <span className="chip">COMPOSED UNDER PRESSURE</span>
                            <span className="chip">RECOGNIZED FOR FAST EXECUTION</span>
                        </div>
                    </div>

                    <div
                        className="text-micro stream-target"
                        data-chunk-size="2"
                        data-speed="6"
                        style={{ marginTop: "4vh" }}
                    >
                        REACT 19 · NEXT.JS · TYPESCRIPT · FLUTTER/DART · PYTHON · FASTAPI ·
                        WEBSOCKETS
                    </div>
                </section>

                {/* FOLD 8 — CTA / CLOSE */}
                <section id="fold8" data-stream-block style={{ display: "none" }}>
                    <div
                        className="text-large stream-target measure"
                        data-chunk-size="2"
                        data-speed="30"
                        style={{ maxWidth: "20ch" }}
                    >
                        I&apos;M LOOKING FOR THE NEXT TEAM TO BUILD THIS KIND OF THING
                        WITH.
                    </div>

                    <div
                        className="text-body stream-target"
                        data-chunk-size="2"
                        data-speed="14"
                        style={{ marginTop: "4vh" }}
                    >
                        If you&apos;re building AI products that need to do more than talk,
                        reach out.
                    </div>

                    <div className="cta-row widget" style={{ marginTop: "5vh" }}>
                        <button
                            type="button"
                            className="cta-btn"
                            onClick={copyEmail}
                        >
                            EMAIL ME
                        </button>
                        <a
                            className="cta-btn"
                            href="https://www.linkedin.com/in/chaudhary-srishti/"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            LINKEDIN
                        </a>
                        <a
                            className="cta-btn"
                            href="/resume.pdf"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            RESUME
                        </a>
                    </div>
                </section>

                {/* FOOTER */}
                <footer data-stream-block style={{ display: "none" }}>
                    <div className="footer-row text-micro widget">
                        <button
                            type="button"
                            className="footer-link"
                            onClick={copyEmail}
                        >
                            EMAIL
                        </button>
                        <a
                            href="https://www.linkedin.com/in/chaudhary-srishti/"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            LINKEDIN
                        </a>
                        <a
                            href="https://github.com/chaudhary-srishti"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            GITHUB
                        </a>
                    </div>
                    <div className="text-micro stream-target" data-speed="6" data-chunk-size="2">
                        © 2026 · BUILT WITH CLAUDE CODE
                    </div>
                    <div className="text-micro stream-target" data-speed="10">
                        END OF TRANSMISSION //
                    </div>
                    {/*
                      genea · γενεά (gk.) — "origin, birth, generation, lineage:
                      the source a line descends from." every token stream on this
                      page traces back to where it began. so does the name on the door.
                    */}
                </footer>

                <div id="stream-sentinel" style={{ height: 1 }} />
            </main>

            <div
                className={`copy-banner${copied ? " show" : ""}`}
                role="status"
                aria-live="polite"
            >
                <span className="copy-banner-label">COPIED</span>
                <span className="copy-banner-email">{EMAIL}</span>
            </div>
        </>
    );
}


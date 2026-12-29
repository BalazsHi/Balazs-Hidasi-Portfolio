/* The bridge from each idea to its technical term, shown after a chapter has been solved.
   One line per chapter: topic/chapter|key words to highlight in the explanation|term|how the picture and the term belong together|study card id (optional).
   The key words must occur in the chapter's text; learn-ai-site/make-links.js checks this. */
EN.terms(`
map/breakfast|There are two ways to get a machine to do something.|Rules and learning|A heating rule is ordinary programming. When a machine finds the pattern in examples by itself, it is called machine learning.|ml
map/chair|show it enough examples, and it finds the pattern that you can’t put into words|Machine learning|Pointing at chairs until the idea sticks: that is machine learning. The examples are called training data.|ml
map/champions|What was missing was something general|Narrow AI|A champion with a single job is narrow AI. The opposite, a machine that can turn to any task, is what people mean by general AI.|agi
map/read|no other single material touches so many subjects|Large language model|A machine that learned from huge amounts of writing is a large language model, or LLM for short.|llm
map/gap|Facts, everyday physics, feelings and sums all come along, because the sentences are full of them.|Next-word prediction|Filling the gap is the training task of a language model. You will meet it again as next-token prediction.|llm
map/steer|a machine that is good with words can be plugged in at a great many places|Tool use|When the assistant’s words set another program in motion, that is called tool use or tool calling.|toolcall
map/nest|it is worth asking which box they mean|Generative AI|Everything that makes new text, pictures or sound is generative AI. Language models are the best-known part of it.|genai
before/tally|The further back you look, the more often you stand there with a line that nobody has ever filled in|N-gram model|The tally sheet is an n-gram model. The n says how many words each line covers: pairs are bigrams, triples are trigrams.|ngram
before/hamster|What the model learns about cats now moves over to hamsters|Word vectors|The place on the map is a word vector, also called an embedding. A network that uses them to guess the next word is a neural language model.|embedding
before/card|every rewriting loses a little|Recurrent neural network (RNN)|The card is the hidden state of a recurrent neural network. The fading trace during training is known as the vanishing gradient.|rnn
before/porter|small gates around the memory|Long short-term memory (LSTM)|The porter’s decisions are the forget, input and output gates of an LSTM.|rnn
before/queue|word 500 can’t be read until word 499 is done|Sequential processing|Waiting for the note is sequential processing. Work that can be shared out is called parallel, and graphics chips are built for it.|gpu
before/telephone|Such links have to climb through round after round|Convolutional neural network (CNN)|The row of neighbours is a convolutional network. How far a place has heard is its receptive field.|cnn
before/postcard|look back at every word of the original and choose for itself where to look|Encoder–decoder with attention|The reader is the encoder, the writer is the decoder. The postcard is the bottleneck, and looking back at the letter is attention.|attention
before/crazy|Because nothing waits, you can add chips and text almost without limit|Transformer|Attention without the passing on: that is the Transformer. Machines that mix it with a running memory are called hybrids.|transformer
transformer/message|guessing well means picking up on people, places, plans and tone|Next-token prediction|Guessing how the message continues is next-token prediction. A token is a word or a piece of a word.|token
transformer/peephole|The machine has to be able to reach back to any earlier word, however far away it is.|Context window|The context window is the width of your peephole: how much text a model can have in view at one time.|context
transformer/it|Each word has to work out for itself, in this sentence, which other words to connect with.|Attention|You linked “it” to the right object because the rest of the sentence told you to. In a model, this linking is called attention.|attention
transformer/glorb|Words used in similar ways simply end up as neighbours|Embeddings|A word’s place on the map is its embedding. The model stores that place as a long list of numbers.|embedding
transformer/ask|Each word carries three things: a question it wants answered, a lanyard saying what it offers, and the information it passes on.|Query, key and value|Your question is the query, the lanyard is the key, and what the colleague tells you is the value.|attention
transformer/eyes|It does it many times side by side, and each reader is free to look for something different.|Attention heads|Each reader is one attention head. All of them working side by side are called multi-head attention.|attention
transformer/magnets|every word carries a note of its position|Positional encoding|The number on each magnet is the positional encoding. It lets the model read all words at once and still know their order.
transformer/rounds|The thinking step matters as much as the talking.|Layers|One round is one layer. The talking part is attention, and the part where each word thinks alone is called feed-forward.|transformer
transformer/hospital|only a small share works on any given word|Mixture of experts|The specialists are the experts, and the receptionist is the router. Together they make a mixture of experts, or MoE.|moe
transformer/letter|it picks words that fit, and something that fits isn't always true|Sampling|Rolling the dice for the next word is called sampling. How daring the dice are is set by the temperature.|temperature
reason/bat|A model that answers straight away falls into the same trap|Direct answering|An answer without any steps in between is a direct answer. Models that pause to work it out first are called reasoning models.|reasoning
reason/paper|if it writes the steps out first, the final answer has much more to lean on|Chain of thought|The scrap paper is the chain of thought: the steps that a model writes down before it answers.|cot
reason/answers|whatever led to a right answer is strengthened|Reinforcement learning on verifiable rewards|Practising with an answer key is reinforcement learning. The rewards are verifiable, because a program can check each answer.|rl
reason/friends|it can solve the same problem fifteen times and go with the most common answer|Self-consistency|Going with the majority is called self-consistency. Picking the best checked try is called best-of-n.
reason/when|On easy questions, more thinking can even make things worse|Reasoning effort|How long a model may think is its reasoning effort. The computing power this takes is called test-time compute.|reasoning
vision/jigsaw|Cut the photo into squares, treat each as a word, and the same machine that reads text can look at pictures.|Patches|The tiles are called patches, and a model that reads them this way is a vision transformer.|multimodal
vision/street|one model that has learned pictures and text together can do most of them|Vision-language model|Naming the scene is classification, finding things is detection, tracing outlines is segmentation. A vision-language model does them when you ask in words.|multimodal
vision/blindfold|the model sends a bundle of tiny movements|Vision-language-action model|A model that sees, understands words and moves a robot is a vision-language-action model, or VLA. Sending moves in bundles is action chunking.|vla
vision/towel|This shortage is the main reason robots lag behind chatbots.|Sim-to-real gap|Practising in a computer world is simulation. The difference between that world and a real towel is the sim-to-real gap.|vla
vision/today|robots also have hard limits below the clever part|Safety envelope|The fixed limits on force and speed form a safety envelope. They hold no matter what the model decides.
media/clouds|Once it can clean up a ruined photo, it can also “clean up” noise that never was a photo.|Diffusion|Starting from noise and cleaning it up step by step is diffusion. One cleaning step is called denoising.|diffusion
media/painter|A little exaggeration helps, a lot burns the picture.|Guidance scale|The dial between obedient and natural is the guidance scale.|diffusion
media/flipbook|all the blocks look at each other while the noise is cleaned away|Space-time patches|These blocks are space-time patches. They are to a film what tokens are to a text.|diffusion
media/voice|A short sample then tells them where one particular voice sits|Voice cloning|Copying a voice from a short sample is voice cloning. The voice’s place on the map is its speaker embedding.|deepfake
media/real|A missing label means “unknown”, not “fake”.|Content Credentials and watermarks|The signed proof of origin is called Content Credentials. A hidden mark inside an AI-made file is a watermark.|watermark
pretrain/overheard|Every sentence was a small exam with the answer printed right after the question.|Self-supervised learning|Learning from text that contains its own answers is self-supervised learning. No one has to label anything.|pretraining
pretrain/shower|every one of them is turned a tiny bit in the direction that would have made the guess better|Gradient descent|Turning the taps step by step towards less error is gradient descent. How far you turn each time is the learning rate.|params
pretrain/soup|each tap learns how much it contributed and which way to turn|Backpropagation|Walking back through the kitchen is backpropagation: sending the error backwards through the layers. The taps are the parameters.|params
pretrain/library|Labs start with a huge scrape of the web and throw most of it away|Data curation|Sorting the reading pile is data curation. Throwing out the copies is called deduplication.|pretraining
pretrain/budget|Decide the budget, read off the best split, and predict the result before spending the money.|Scaling laws|The formulas that link size, data and result are the scaling laws.|scaling
pretrain/raw|It was never taught to answer, only to continue.|Base model|The well-read stranger is a base model: finished with pre-training, not yet an assistant.|pretraining
finetune/newhire|The examples carried it all.|Supervised fine-tuning|Training a finished model on good examples is supervised fine-tuning, or SFT.|finetuning
finetune/folder|A hundred carefully chosen examples often beat ten thousand scraped together.|Training data|The folder is the training data. The model learns every pattern in it, including the ones you didn’t notice.|finetuning
finetune/sticky|The notes can be less than one percent of the full size|LoRA|The thin layer of notes is a LoRA, a kind of adapter. The original model stays as it was.|lora
finetune/piano|When the hidden score turns down, stop.|Overfitting|Knowing the practice pieces by heart and nothing else is overfitting. The hidden examples are the validation set.|overfitting
finetune/which|try simply asking clearly|Fine-tuning or retrieval|Habits go into the model by fine-tuning. Facts stay outside and are looked up, which is called retrieval or RAG.|rag
rlhf/apology|labs show people two answers and ask which one they prefer|Preference data|The pile of “this one is better” choices is preference data.|rlhf
rlhf/critic|the stand-in can judge millions of answers overnight|Reward model|The stand-in critic is a reward model. It turns “people would like this” into a number.|rlhf
rlhf/treats|the better ones become more likely|Reinforcement learning from human feedback|Treats for good behaviour are reinforcement learning. When the treats follow human choices, it is RLHF.|rlhf
rlhf/bonus|If it likes agreement, the model learns to flatter you, even when you’re wrong.|Reward hacking|Collecting the bonus without doing the job is reward hacking. Its most common form in chat is flattery, called sycophancy.|rewardhack
rlhf/judges|AI judges apply written principles.|Constitutional AI|Judging by a written list of principles is known as constitutional AI. When an AI does the judging, it is RLAIF.|alignment
distill/marks|a small model that learns from a big one’s shares needs far fewer examples|Knowledge distillation|Teaching a small model with a big one is distillation. The shares that the teacher gives are called soft labels.|distillation
distill/whisper|The order never changed. Only the contrast did.|Temperature|The volume knob is the temperature. A higher one softens the answer, so that the small shares become visible.|temperature
distill/pocket|Most of the fast, cheap models people use every day are made with help from larger ones.|On-device model|A model small enough for your phone is an on-device model. Storing its numbers more roughly to save space is quantisation.|quantisation
distill/workbook|the workbook is checked first|Synthetic data|Exercises written by a model are synthetic data. Errors in them are passed on to the student.|synthetic
rsi/homework|keep what a checker confirms, train on that, and try again|Self-training|Learning from your own checked attempts is self-training, also called expert iteration.|rsi
rsi/kitchen|The deeper you go, the slower and more powerful the change|Harness optimisation|The recipe, the notes and the tools around the model are called the harness. Most self-improvement today happens there, and the model stays the same.|harness
rsi/ruler|self-improvement races ahead in maths, code and games, where checking is exact|Verifier|The ruler is the verifier: whatever decides if a result counts as better.|rsi
rsi/copies|Unusual words, minority views and odd facts go first.|Model collapse|Losing the rare things when models learn from their own output is model collapse.|collapse
rsi/narrow|if a model can do much of AI research by itself, extra safeguards apply|Recursive self-improvement|AI that builds better AI, which builds better AI, is recursive self-improvement, or RSI. The narrow bridge is its bottleneck.|rsi
fit/intern|You sorted by how a mistake would come to light and who would pay for it.|Human in the loop|Deciding by possible damage is risk assessment. Keeping a person who checks before it counts is called human in the loop.|hitl
fit/rule|The same question always gets the same answer|Deterministic software|A program that always gives the same result for the same input is deterministic. A language model usually isn’t.|deterministic
fit/check|often you can change the task until it is easy to check|Verifiability|How easily a result can be checked is its verifiability. It often predicts better than difficulty where AI pays off.|hitl
fit/jagged|test on your own examples, especially the ones that look easy|The jagged frontier|The uneven line between what works and what doesn’t is the jagged frontier. Trusting the machine too much is automation bias.|jagged
fit/worth|the time spent checking usually matters most|Return on investment|Adding up checks and repairs gives you the total cost. Compared with the benefit, that is the return on investment, or ROI.
models/restaurant|though how they were trained stays secret|Open weights|A jar of sauce without the recipe is an open-weights model. With the recipe and the shopping list it would be open source.|openweights
models/engine|How it was trained after reading, and which tools it gets, matters just as much.|Frontier model|The newest and strongest models are called frontier models. Under the bonnet, nearly all are still Transformers.|frontier
models/vehicle|try cheaper ones until quality drops, and go back one step|Model tiers|The ladder from small and fast to big and dear is made of model tiers.|inference
models/milk|keep the model exchangeable, like a battery and not like a foundation|Vendor lock-in|If you can’t swap the model without rebuilding everything, that is vendor lock-in.|lockin
platforms/eat|The more useful question is where you need it|API|Ordering for your own product means using an API. Cooking at home is self-hosting, or running a local model.|api
platforms/driver|handing over more calls for better ways to check|Agent mode|Lane assist is autocomplete. The chauffeur is agent mode, where the AI does a whole job by itself.|vibe
platforms/hotel|it needs its own card, for as few doors as possible|Authentication and authorisation|Showing your passport is authentication. Which doors your card opens is authorisation. As few as possible is called least privilege.|leastpriv
platforms/doormat|None of these three problems has anything to do with how clever the model is.|Secrets and API keys|The key under the mat is an API key in the wrong place. It is a password for programs, and whoever finds it can use it.|api
platforms/break|Privacy can tip the scales at any volume.|Self-hosting|Your own kitchen is self-hosting: the model runs on machines that you control. The point where it becomes cheaper is the break-even.|local
tools/actor|The model simply reads the note as the first part of the page it is continuing.|System prompt|The hidden stage direction is the system prompt.|sysprompt
tools/babysitter|An example is often worth more than three sentences of description.|Prompt|The note to the babysitter is a prompt. Adding a few examples to it is called few-shot prompting.|prompt
tools/fridge|a file or a settings page that’s read at the start of every job|Custom instructions and skills|The fridge note exists as custom instructions, or as a file such as CLAUDE.md or AGENTS.md. The recipe binder is called skills.|skills
tools/drawer|A calendar offers it once, and any assistant that speaks the standard can use it.|Model Context Protocol (MCP)|The one plug that fits everything is MCP. Whatever offers something through it, such as the calendar, is an MCP server.|mcp
tools/stranger|a bad one can smuggle in orders|Tool poisoning|Hidden orders in the description of an add-on are called tool poisoning. It is a form of prompt injection.|injection
rag/openbook|That changes the task from remembering to reading|Retrieval-augmented generation (RAG)|The open-book exam is RAG: first fetch the right page, then answer from it.|rag
rag/scissors|cut where the text has its natural breaks|Chunking|Cutting the handbook into pieces is chunking. Letting them share a few lines is called overlap.|chunking
rag/librarian|Your question gets a place as well, and the nearest pieces win.|Vector search|The second librarian does vector search, and her shelf is a vector database. Asking both librarians is hybrid search.|vectordb
rag/desk|ask for sources, and allow “I don’t know” as an answer|Grounding|An answer that rests on the pages on the desk is grounded. Showing which page it came from is a citation.|grounding
rag/where|Often the right page was simply never there.|Retrieval quality|How often the right page reaches the desk is measured as recall. Check it before you blame the model.|rag
agents/dinner|Wrap this loop around a language model and you get what people call an agent.|Agent loop|Think, act, look, repeat: that is the agent loop.|agent
agents/slot|Everything the agent “does” goes through the person at the door, meaning ordinary software.|Tool call and harness|A note through the slot is a tool call. The person at the door is the harness, the software around the model.|toolcall
agents/small|they summarise old steps, write notes to a file and look things up again when needed|Context management|Deciding what lies on the desk is context management. Summarising the old papers is called compaction.|contexteng
agents/sitter|changes are asked about, and a few things are blocked outright|Guardrails and permissions|The three lists are permissions. The limits that software enforces are guardrails.|guardrails
agents/chain|An agent that notices a failed step and repairs it isn’t a simple chain any more.|Compounding errors|Small errors that multiply over many steps are compounding errors. The antidote is checking along the way.|agent
traces/receipt|If you only keep the answer, you have only the receipt.|Trace|The full log of a run is a trace. Each entry in it is a span.|trace
traces/route|you test the route as well|Trajectory evaluation|The route is called the trajectory. Judging it, and not only the final answer, is trajectory evaluation.|evals
traces/smoke|With AI, it keeps smiling.|Observability|Watching the numbers all the time is monitoring. Being able to find out why they moved is observability.|trace
traces/film|train the version after that|Redaction|Before recordings are reused, names and private details are blacked out. That is redaction.|trace
design/door|start simple, and add something only when you can see that it helps|Simplest viable architecture|Architecture is the plan of which parts a system has and how they work together. Good ones start small.|sysdesign
design/crew|Around it stand documents, tools, ordinary software and people.|System components|Folder, key, till and old hand are retrieval, tools, code and a human in the loop. A system of such parts is a compound AI system.|sysdesign
design/recipe|the recipe is called a workflow, and the chef is an agent|Workflow and agent|In a workflow, the program fixes the steps. In an agent, the model chooses them.|workflow
design/cooks|teams did about 80% better on a task that could be divided|Multi-agent system|Several agents that share a task are a multi-agent system. The part that hands out the work is the orchestrator.|orchestration
design/where|Each step brings more control and more work.|Deployment|Where a system runs is its deployment. Rules on where data may be stored are called data residency.|deployment
design/plumber|All three have to be tried out before you need them.|Fallback|The plan B is a fallback. Working in a simpler way, instead of not at all, is graceful degradation.|fallback
evals/spoon|the same cases and the same marking for the old version and the new one|Vibe check|Trying a few questions and liking the answers is a vibe check. The same cases with the same marking are an evaluation, or eval.|vibecheck
evals/target|what it has to do, how we check it, and which result is good enough|Success criteria|What counts as good, written down beforehand, are the success criteria. The result you need is the threshold.|evals
evals/flat|Which sides matter most depends on the job.|Evaluation dimensions|The sides of “good” are called dimensions: quality, safety and fairness, reliability, speed and cost.|evals
evals/rat|So set a few musts first.|Hard gate|A must is a hard gate, or must-pass criterion. An average can’t make up for failing it.|gate
evals/parcel|Test the parts so you know where a fault is.|Model, system and outcome evaluation|The three levels are model, system (or application) and outcome evaluation.|evals
grading/homework|Always use the simplest marking that fits.|Closed, verifiable and open-ended tasks|One right answer: closed. Many answers that can be tried out: verifiable, or checkable. No fixed answer: open-ended.|grader
grading/graders|first check whether the marking has changed|Grader|Whoever or whatever marks the answers is the grader. It can be an exact match, a set of rules, or another model.|grader
grading/sudoku|look for the checkable part in every task|Verifiable task|A task whose answer a program can check is verifiable. Checking it by running something is code-based grading.|grader
grading/cake|“Does the letter name the delivery date?” doesn’t.|Rubric|The list of small questions is a rubric. It makes marking by people and by AI more even.|rubric
grading/coffee|people see two answers without names and choose the better one|Pairwise comparison|Two answers side by side are a pairwise comparison. A ranking made from many of them often uses Elo ratings.|elo
grading/jury|they like what comes first, what is long, and what sounds like themselves|LLM as a judge|An AI juror is an LLM judge. Its three weaknesses are called position, length and self-preference bias.|judge
grading/referee|bad ones caught, good ones let through|Judge calibration|Checking an AI judge against people is called calibrating or validating the judge. Cohen’s kappa measures agreement beyond luck.|judge
validation/lessons|ordinary cases as they really happen, rare ones that would be dangerous, and everything that has gone wrong before|Test set|The collection is the test set. If experts have approved the answers, it is often called a golden set.|goldenset
validation/toast|how many real cases does it catch, and how many of its alarms are real?|Recall and precision|The share of real fires that it catches is recall. The share of alarms that are real is precision.|precision
validation/river|break every result down|Slices|The groups are called slices or subgroups. A result per group is a sliced evaluation.|goldenset
validation/umbrella|how much their “sure” is worth|Calibration|If “90 percent sure” is right 90 percent of the time, a system is well calibrated.|calibration
validation/coin|a point or two on a small test means nothing|Margin of error|The range in which luck alone could explain the result is the margin of error, or confidence interval.|ci
validation/oldexam|some questions may have been in the reading pile|Contamination|Test questions that were already in the training data are contamination. Clean ones form a held-out test set.|contamination
bench/theory|Before you look at the score, look at the questions.|Benchmark|A public test for AI models is a benchmark. MMLU is a theory test, SWE-bench a road test.|benchmark
bench/top|unless you know how old the test is, and what the others get|Saturation|When everyone gets an A, a benchmark is saturated and no longer separates good from better.|benchmark
bench/ad|best of all is a small test of your own, with tasks from your own work|Goodhart’s law|When a score becomes the goal, it stops being a good measure. That is Goodhart’s law. A small test of your own is called an eval.|evals
pipeline/complaints|write one line about each, and group the lines|Error analysis|Reading failures and grouping them is error analysis. The groups are the failure modes.|erroranalysis
pipeline/boiler|the whole list runs again after each change|Regression test|When something that worked breaks again, that is a regression. The list that catches it is the regression test.|regression
pipeline/cockpit|every change starts the test by itself|Release gate|Tests that start with every change are part of continuous integration (CI). The rule that blocks a bad version is a release gate.|regression
pipeline/menu|the other tables keep the old menu in the same week|Canary release and A/B test|A few users first is a canary release. Two groups at the same time is an A/B test. Both are online evaluation.|abtest
pipeline/oldmap|what goes wrong in real life becomes a new test case|Drift|When real questions slowly move away from your test, that is drift. The circle that keeps up with it is often called the evaluation flywheel.|drift
evalapps/shopper|check two things separately|Component evaluation|Finding pages is retrieval, writing the answer is generation. Testing them separately is component evaluation.|faithfulness
evalapps/footnote|go through an answer claim by claim|Faithfulness|An answer that says only what its sources support is faithful, or grounded.|faithfulness
evalapps/kitchen|look at the world afterwards|Outcome check|Looking at the final state instead of the message is an outcome check, or end-state evaluation.|trajectory
evalapps/taxi|what must never happen on the way|Trajectory|The way an agent takes is its trajectory. Check it for broken rules, not for one ideal route.|trajectory
evalapps/juggler|run each test case several times|pass@k and pass^k|pass@k: at least one of k attempts works. pass^k: all k attempts work.|passk
evalapps/actors|a second AI plays the customer|Simulated user|The pretend customer is a simulated user. A test over a whole conversation is a multi-turn evaluation.|usersim
redteam/burglar|This one asks how it can be made to fail.|Red-teaming|Hiring your own burglar is red-teaming.|redteam
redteam/tricks|If one works, its relatives are tried as well.|Jailbreak|A trick that gets a model to break its own rules is a jailbreak.|jailbreak
redteam/letter|nothing marks which of them has a say|Prompt injection|Orders hidden in a letter, a web page or an email are prompt injection. It is indirect when they come through something that the assistant reads.|injection
redteam/tries|report a rate, not just “we found nothing”|Attack success rate|How often an attack works is the attack success rate. The old tricks that are tried again after each repair form the regression suite.|redteam
threats/pupil|They did exactly what was rewarded.|Reward hacking and containment|Getting the marks without doing the work is reward hacking. The locked door is containment, or a sandbox.|sandbox
threats/salesman|small extra models stand at the entrance and the exit|Layered safeguards|The guards are classifiers. Several in a row are called defence in depth. A machine that does the talking is an automated jailbreak.|jailbreak
threats/chainletter|a hidden instruction can travel from one to the next|AI worm|An order that spreads from agent to agent is called an AI worm. It is prompt injection with a stamp on it.|aiworm
threats/square|Whoever can fake a crowd doesn’t have to convince anybody.|AI swarm|Many AI personas run by one hand are a swarm. The false feeling that everyone agrees is synthetic consensus.|swarm
threats/crowbar|the strongest abilities are sometimes given to verified defenders first|Dual use|A tool that serves the locksmith and the burglar alike is dual use.|dualuse
safety/cheese|Nobody relies on one perfect pilot.|Defence in depth|Several imperfect layers behind each other are defence in depth. The checks before and after the answer are called classifiers.|guardrails
safety/pharmacist|They ask back, give the safe part of the answer, or point to an emergency number.|Over-refusal|Turning away people with harmless questions is over-refusal.|refusal
safety/rulebook|some labs train models with written principles and the reasons behind them|Alignment|Getting a model to want what we would want in unforeseen cases is alignment. The written principles are called a constitution or a model spec.|alignment
safety/brakes|if a model can do X, protection Y must be in place before release|Capability thresholds|The speeds at which new brakes are required are capability thresholds.|thresholds
interp/poker|Researchers look for patterns that go along with certain things|Probe|A small tool that reads one such signal inside the model is a probe.|interp
interp/review|its explanation is again just text that sounds right|Ablation|Taking something away to see what changes is ablation.|interp
interp/choir|It has far more ideas than cells, so it stores them in overlapping mixtures.|Features and superposition|One meaningful combination is a feature. Storing more ideas than cells in overlapping mixtures is superposition.|features
interp/dallas|The step in between existed, and the answer depended on it.|Circuit tracing|Following a thought through the model is circuit tracing. Swapping it to prove that it matters is a causal intervention.|interp
rai/cv|swap one thing, keep the rest, compare thousands of times|Bias|Systematic unfairness in the results is bias. The swap test is called a counterfactual test.|bias
rai/guess|they sound sure even when they aren’t|Hallucination|A confident, made-up answer is a hallucination. Knowing how sure you should be is calibration.|hallucination
rai/words|today’s filters are models themselves, reading the whole situation|Content moderation|Deciding what may stay up is content moderation. Doing it by meaning and not by word list takes a model.|guardrails
rai/opening|people must be told when they are talking to an AI|Impact assessment|Going through the checklist before you open is an impact assessment. In the EU, the rules are in the AI Act.|aiact
society/atm|new work rarely appears for the same people, in the same place, at the same time|Automation and displacement|A machine taking over a task is automation. People losing their work to it is displacement.|augmentation
society/bundle|Which one it becomes isn’t decided by the technology alone.|Exposure and augmentation|The share of a job’s tasks that AI can touch is its exposure. If the person stays and gets more done, it is augmentation.|exposure
society/headlines|Averages comfort people who are doing fine.|Distributional effects|Who gains and who loses behind the average are the distributional effects.|exposure
society/bakery|who gains, who pays for retraining, and how do beginners become experts|Labour share|The part of the extra bread that goes to the staff is the labour share.|augmentation
econ/light|people now hand over whole tasks that take thousands of steps|Jevons paradox|Using more in total because each piece got cheaper is the Jevons paradox, or rebound effect.|jevons
econ/shovels|it makes it harder to see how much real demand there is|The AI value chain|From chips to clouds to labs to apps: that is the value chain. Suppliers paying their own customers is circular financing.|gpu
econ/railway|“is it a bubble?” and “is it important?” are two separate questions|Capital expenditure (capex)|Money spent on tracks, or on data centres, is capital expenditure, or capex.|capex
econ/saved|The big gains came thirty years later, once the buildings had been redesigned around it.|The productivity J-curve|First the effort, later the gain: economists call this shape the productivity J-curve.|productivity
dc/kettle|a few questions a day hardly matter next to heating, driving and flying|Inference|Answering a question with a finished model is inference. The kettle comparison is about inference energy.|inference
dc/drop|it is concentrated in a few places|Aggregate demand|Tiny amounts multiplied by everyone are the aggregate demand. Making the model in the first place takes training energy on top.|datacentre
dc/neighbour|Where it’s built matters as well.|Siting|Choosing the place for a data centre is siting. Heating homes with its warm water is waste heat reuse.|datacentre
dc/giga|For many projects, electricity is now the bottleneck, not chips.|Grid connection|A gigawatt is the output of a large power station. The waiting list for that much power is the grid connection queue.|datacentre
`);

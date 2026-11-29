export type DiscoveryKind="model"|"family"|"provider"|"skill"|"tool"|"agent"|"workflow"|"prompt"|"api"|"framework"|"sdk"|"dataset"|"benchmark"|"application"|"vector-database"|"runtime"|"protocol";
export interface DiscoveryEntry { id:string; slug:string; name:string; description:string; category:string; publisher:string; kind:DiscoveryKind; tags:string[]; capabilities:string[]; related:string[]; sourceUrl?:string; documentationUrl?:string; status:"published"|"beta"|"coming-soon"; dataQuality:"editorial"|"source-verified"|"community"; properties:Record<string,string|number|boolean|string[]|null>; }
export interface DiscoveryCategory { slug:string; title:string; description:string; route:string; kind:DiscoveryKind; icon:string; items:DiscoveryEntry[]; }
const make=(kind:DiscoveryKind,id:string,name:string,description:string,category:string,publisher:string,tags:string[],capabilities:string[],properties:DiscoveryEntry["properties"]={},sourceUrl?:string,documentationUrl?:string):DiscoveryEntry=>({id,slug:id,name,description,category,publisher,kind,tags,capabilities,related:[],sourceUrl,documentationUrl,status:"published",dataQuality:"editorial",properties});
const providerData=[
["openai","OpenAI","AI research and deployment company publishing GPT models and developer APIs.","https://openai.com/","https://platform.openai.com/docs"],
["anthropic","Anthropic","AI company publishing Claude models and developer APIs.","https://www.anthropic.com/","https://docs.anthropic.com/"],
["google","Google","AI research and product organization offering Gemini models and developer services.","https://ai.google/","https://ai.google.dev/"],
["meta","Meta","Technology company publishing Llama open-weight models and related resources.","https://ai.meta.com/","https://www.llama.com/docs/"],
["mistral","Mistral AI","AI company providing hosted models, APIs and open-weight releases.","https://mistral.ai/","https://docs.mistral.ai/"],
["deepseek","DeepSeek","AI company publishing reasoning and general-purpose models and API access.","https://www.deepseek.com/","https://api-docs.deepseek.com/"]
] as const;
const modelData=[
["gpt-4o","GPT-4o","Multimodal model entry for text and image understanding. Tool-use support depends on endpoint.","OpenAI","Multimodal",["multimodal","vision","tool-use"],["Text","Image input","Tool calling"],"GPT",false,"https://openai.com/index/hello-gpt-4o/","https://platform.openai.com/docs/models"],
["claude-sonnet","Claude Sonnet","Claude model tier for reasoning, coding and multimodal work. Exact capabilities vary by version.","Anthropic","Reasoning",["reasoning","coding","vision"],["Reasoning","Coding","Image input"],"Claude",false,"https://www.anthropic.com/claude","https://docs.anthropic.com/"],
["gemini-pro","Gemini Pro","Gemini Pro tier for reasoning and multimodal tasks. Check release documentation for exact limits.","Google","Multimodal",["multimodal","reasoning","long-context"],["Reasoning","Multimodal input","Tool use"],"Gemini",false,"https://deepmind.google/technologies/gemini/","https://ai.google.dev/gemini-api/docs"],
["llama","Llama","Meta open-weight model family entry. Select a specific release and license before production use.","Meta","Open-weight",["open-weights","self-hosting"],["Text generation","Self-hosting options"],"Llama",true,"https://www.llama.com/","https://www.llama.com/docs/"],
["mistral-large","Mistral Large","Mistral model offering. Features and limits depend on version and serving provider.","Mistral AI","General purpose",["reasoning","multilingual","tool-use"],["Text generation","Reasoning","Tool use"],"Mistral","Version dependent","https://mistral.ai/","https://docs.mistral.ai/"],
["deepseek-v3","DeepSeek V3","DeepSeek general-purpose model line. Confirm release, endpoint and license before deployment.","DeepSeek","General purpose",["reasoning","coding","open-weights"],["Reasoning","Coding","Text generation"],"DeepSeek","Release dependent","https://www.deepseek.com/","https://api-docs.deepseek.com/"]
] as const;
const familyData=[
["gpt","GPT","OpenAI GPT family. Compare individual releases because capabilities, modalities, pricing and context limits vary.","OpenAI","Proprietary",["reasoning","multimodal","tool-use"],["Text","Multimodal variants","Tool use"],"https://openai.com/","https://platform.openai.com/docs/models"],
["claude","Claude","Anthropic Claude family, spanning model tiers for different combinations of speed, cost and capability.","Anthropic","Proprietary",["reasoning","coding","vision"],["Reasoning","Coding","Vision on supported versions"],"https://www.anthropic.com/","https://docs.anthropic.com/"],
["gemini","Gemini","Google multimodal model family. Compare releases and endpoints for modality support and context limits.","Google","Proprietary",["multimodal","reasoning","long-context"],["Text","Image","Audio/video on supported versions"],"https://deepmind.google/technologies/gemini/","https://ai.google.dev/gemini-api/docs"],
["llama","Llama","Meta open-weight Llama family. Review each release's license and acceptable-use terms.","Meta","Open-weight",["open-weights","self-hosting"],["Text","Vision on supported versions","Self-hosting"],"https://www.llama.com/","https://www.llama.com/docs/"],
["mistral","Mistral","Mistral portfolio of proprietary and open-weight models. Licensing and deployment differ by release.","Mistral AI","Mixed",["open-weights","reasoning","multilingual"],["Text","Reasoning","Deployment choices"],"https://mistral.ai/","https://docs.mistral.ai/"],
["deepseek","DeepSeek","DeepSeek family covering general-purpose, reasoning and coding-focused releases.","DeepSeek","Mixed",["reasoning","coding","open-weights"],["Reasoning","Coding","Open model releases"],"https://www.deepseek.com/","https://api-docs.deepseek.com/"]
] as const;
const generic=[
["tools","Tools","Focused utilities and callable capabilities for AI workflows.","tool","wrench",[["prompt-optimizer","Prompt optimizer","AI engineering","Improve prompts with clearer instructions.",["prompt","optimization"]],["json-formatter","JSON formatter","Developer utilities","Format and validate JSON in the browser.",["json","formatting"]],["website-url-extractor","Website URL extractor","Website utilities","Extract and review links from a website.",["website","seo"]],["csv-analyzer","CSV analyzer","Data utilities","Inspect CSV structure and summarize columns.",["csv","data"]],["mermaid-diagram","Mermaid diagram generator","Developer utilities","Create diagram source from a workflow description.",["diagrams","docs"]],["ai-cost-calculator","AI cost calculator","Calculators","Estimate costs when current provider prices are supplied.",["pricing","tokens"]]]],
["agents","Agents","Complete AI agents, objectives, capabilities and runtime requirements.","agent","bot",[["research-agent","Research agent","Research","Plans research, gathers sources and synthesizes findings.",["research","web"]],["coding-agent","Coding agent","Development","Assists with code exploration, implementation and testing.",["code","repository"]],["data-agent","Data analysis agent","Data","Analyzes datasets and produces structured findings.",["data","analysis"]]]],
["workflows","Workflows","Reusable multi-step AI and automation processes.","workflow","workflow",[["research-workflow","Research and synthesis","Research","Collect sources, extract claims, compare evidence and prepare a report.",["research","analysis"]],["code-review-workflow","Pull request review","Development","Inspect a pull request, evaluate risk and produce review findings.",["github","code-review"]],["document-processing","Document processing","Productivity","Extract, summarize and classify supplied documents.",["documents","extraction"]]]],
["prompts","Prompts","Reusable prompt templates with variables, examples and evaluation guidance.","prompt","message-square-text",[["research-brief","Research brief","Research","Define a research question, scope and evidence standard.",["research","template"]],["code-review-prompt","Code review prompt","Development","Request prioritized, evidence-backed code review findings.",["code","template"]],["product-requirements","Product requirements","Product","Draft product requirements from a problem statement.",["product","planning"]]]],
["apis","APIs","Public API discovery with links to official developer references.","api","code",[["openai-api","OpenAI API","Model APIs","API platform for model inference.",["models","inference"]],["anthropic-api","Anthropic API","Model APIs","API platform for Claude models.",["models","inference"]],["gemini-api","Gemini API","Model APIs","Developer API for Gemini models.",["models","multimodal"]]]],
["frameworks","Frameworks","Libraries and frameworks for building AI applications and agents.","framework","blocks",[["langchain","LangChain","Agent frameworks","Framework ecosystem for composing model-powered applications.",["agents","chains"]],["llamaindex","LlamaIndex","RAG frameworks","Framework for connecting LLM applications to data.",["rag","data"]],["haystack","Haystack","AI frameworks","Framework for search and question-answering pipelines.",["search","rag"]]]],
["sdks","SDKs","Developer libraries for integrating model and platform APIs.","sdk","package",[["openai-sdk","OpenAI SDK","Model SDKs","Client libraries and examples for OpenAI APIs.",["api","client"]],["anthropic-sdk","Anthropic SDK","Model SDKs","Client libraries for Anthropic APIs.",["api","client"]]]],
["datasets","Datasets","Dataset resources, formats, licenses and intended use cases.","dataset","database",[["huggingface-datasets","Hugging Face Datasets","Dataset platform","Dataset discovery and loading ecosystem. Review dataset cards and licenses.",["dataset","ml"]],["common-crawl","Common Crawl","Web corpus","Open web crawl data for research. Review terms and suitability.",["web","corpus"]]]],
["benchmarks","Benchmarks","Evaluation suites and what each benchmark measures.","benchmark","chart",[["mmlu","MMLU","Knowledge","Benchmark family for broad knowledge and reasoning.",["knowledge","evaluation"]],["gsm8k","GSM8K","Mathematics","Grade-school math word-problem benchmark.",["math","reasoning"]],["humaneval","HumanEval","Coding","Code-generation benchmark based on programming problems.",["coding","evaluation"]]]],
["apps","AI applications","AI products and applications across work categories.","application","app-window",[["chatgpt","ChatGPT","AI assistant","AI assistant product for conversation, analysis and task support.",["assistant","productivity"]],["claude-app","Claude","AI assistant","Anthropic AI assistant application.",["assistant","writing"]],["perplexity","Perplexity","AI search","AI-powered answer and search product.",["search","research"]]]],
["vector-databases","Vector databases","Databases and search systems used in retrieval-augmented applications.","vector-database","database",[["pinecone","Pinecone","Managed vector database","Managed vector database service for similarity search.",["vector","managed"]],["qdrant","Qdrant","Vector database","Vector database and similarity search engine.",["vector","self-hosting"]],["weaviate","Weaviate","Vector database","Vector database supporting vector and hybrid search.",["vector","hybrid-search"]]]],
["runtimes","AI runtimes","Local and hosted inference runtimes and serving stacks.","runtime","server",[["ollama","Ollama","Local runtime","Run supported models locally.",["local","inference"]],["vllm","vLLM","Inference serving","High-throughput inference and serving engine.",["serving","inference"]],["llama-cpp","llama.cpp","Local runtime","Inference implementation for supported models and hardware.",["local","quantization"]]]],
["protocols","AI protocols","Protocols and conventions for connecting tools, agents and services.","protocol","network",[["mcp","Model Context Protocol","Tool connectivity","Protocol for connecting AI applications to external tools and resources.",["mcp","tools"]],["a2a","Agent2Agent","Agent interoperability","Protocol initiative for communication between agents.",["agents","interoperability"]]]]
] as const;
const skillItems=[
make("skill","web-research","Web research","Gather relevant sources, cross-check claims and produce a cited synthesis.","Research","ImRabo examples",["research","sources"],["Research planning","Source triangulation","Citation discipline"],{inputs:["Question","Scope"],outputs:["Evidence summary","Sources"],execution:"Requires agent runtime"}),
make("skill","code-review","Code review","Review correctness, security, maintainability, performance and test coverage.","Development","ImRabo examples",["code","security"],["Diff analysis","Risk identification","Test recommendations"],{inputs:["Repository or diff"],outputs:["Findings","Severity"],execution:"Requires repository access"}),
make("skill","technical-writing","Technical writing","Create developer documentation, implementation guides and API references.","Writing","ImRabo examples",["docs","writing"],["Documentation","API reference drafting"],{inputs:["Audience","Source material"],outputs:["Structured documentation"]}),
make("skill","data-analysis","Data analysis","Profile datasets, select methods and communicate analytical limitations.","Data","ImRabo examples",["data","analytics"],["Data profiling","Statistical analysis","Visualization planning"],{inputs:["Dataset","Question"],outputs:["Analysis","Charts","Caveats"]}),
make("skill","seo-audit","SEO audit","Review technical SEO, metadata, indexability and structured data.","Marketing","ImRabo examples",["seo","website"],["Technical audit","Metadata review","Prioritized recommendations"],{inputs:["Website URL"],outputs:["Audit findings"],execution:"Requires crawling tools"}),
make("skill","prompt-engineering","Prompt engineering","Design prompts with roles, constraints, examples, output schemas and evaluation criteria.","AI engineering","ImRabo examples",["prompts","evaluation"],["Prompt design","Prompt testing","Output structuring"],{inputs:["Task","Model context"],outputs:["Prompt","Test cases"]})
];
const categories:DiscoveryCategory[]=[
{slug:"models",title:"AI models",description:"Explore language, reasoning, vision, audio and multimodal models from model publishers and inference providers.",route:"/models/",kind:"model",icon:"brain-circuit",items:modelData.map(([id,name,desc,publisher,cat,tags,caps,family,open,source,docs])=>make("model",id,name,desc,cat,publisher,[...tags],[...caps],{family,provider:publisher,openWeights:open,pricing:"Check provider",contextWindow:"Check model documentation",modalities:["Version dependent"]},source,docs))},
{slug:"model-families",title:"Model families",description:"Understand model generations, variants, capability differences and publisher documentation.",route:"/model-families/",kind:"family",icon:"layers",items:familyData.map(([id,name,desc,publisher,cat,tags,caps,source,docs])=>make("family",id,name,desc,cat,publisher,[...tags],[...caps],{provider:publisher,weightAvailability:cat,modelCount:"Version dependent"},source,docs))},
{slug:"providers",title:"AI providers",description:"Explore model publishers, hosted inference providers and AI infrastructure vendors.",route:"/providers/",kind:"provider",icon:"cloud",items:providerData.map(([id,name,desc,source,docs])=>make("provider",id,name,desc,"Model publisher",name,["models","api","inference"],["Model portfolio","Developer documentation"],{providerType:"Model publisher"},source,docs))},
{slug:"skills",title:"Skills",description:"Reusable instruction packages that give agents repeatable specialist procedures and domain knowledge.",route:"/skills/",kind:"skill",icon:"graduation-cap",items:skillItems},
...generic.map(([slug,title,description,kind,icon,rows])=>({slug,title,description,route:`/${slug}/`,kind:kind as DiscoveryKind,icon,items:rows.map(([id,name,cat,desc,tags])=>make(kind as DiscoveryKind,id,name,desc,cat,"External project",[...tags],[...tags],{verification:"Check official documentation",listingType:"Editorial discovery record"}))}))
];

const relationships: Record<string, string[]> = {
  "gpt-4o": ["gpt", "openai", "prompt-optimizer", "web-research"],
  "claude-sonnet": ["claude", "anthropic", "code-review", "technical-writing"],
  "gemini-pro": ["gemini", "google", "web-research", "data-analysis"],
  "llama": ["llama", "meta", "ollama", "llama-cpp"],
  "mistral-large": ["mistral", "mistral-large", "ollama", "vllm"],
  "deepseek-v3": ["deepseek", "deepseek", "ollama", "vllm", "code-review"],
  "gpt": ["gpt-4o", "openai", "openai-api"],
  "claude": ["claude-sonnet", "anthropic", "anthropic-api"],
  "gemini": ["gemini-pro", "google", "gemini-api"],

  "mistral": ["mistral-large", "mistral", "ollama", "vllm"],
  "deepseek": ["deepseek-v3", "deepseek", "ollama", "vllm"],
  "web-research": ["gpt-4o", "gemini-pro", "research-agent", "research-workflow"],
  "code-review": ["claude-sonnet", "deepseek-v3", "coding-agent", "code-review-workflow"],
  "technical-writing": ["claude-sonnet", "documentation-agent", "research-brief"],
  "data-analysis": ["gemini-pro", "data-agent", "csv-analyzer"],
  "seo-audit": ["website-url-extractor", "research-agent"],
  "prompt-engineering": ["prompt-optimizer", "gpt-4o", "claude-sonnet"],
  "ollama": ["llama", "mistral-large", "deepseek-v3"],
  "vllm": ["mistral-large", "deepseek-v3"],
  "llama-cpp": ["llama"],
};
for (const category of categories) {
  for (const entry of category.items) {
    entry.related = [...new Set(relationships[entry.id] ?? [])];
  }
}

const byKind=new Map<DiscoveryKind,DiscoveryCategory>(categories.map(category=>[category.kind,category]));
export const getDiscoveryCategories=()=>categories;
export const getDiscoveryCategory=(slug:string)=>categories.find(category=>category.slug===slug);
export const getDiscoveryEntry=(kind:DiscoveryKind,slug:string)=>byKind.get(kind)?.items.find(entry=>entry.slug===slug);
export const getAllDiscoveryEntries=()=>categories.flatMap(category=>category.items);
export const getDiscoveryKind=(slug:string)=>categories.find(category=>category.slug===slug)?.kind;
export const getDiscoveryEntryById=(id:string)=>categories.flatMap(category=>category.items).find(entry=>entry.id===id);\nexport const getDiscoveryCategoryForEntry=(id:string)=>categories.find(category=>category.items.some(entry=>entry.id===id));

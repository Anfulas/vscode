async function callAIs(message, model) {
    let modelId, url, promtNmae;
    if (model == 'granite') {
        modelId = 'granite-1.5-pro-latest'
        url = 'https://api.granite.aminer.cn/v1/chat/completions'
        promptName = 'granite-1.5-pro-latest'
    }
    else if (model == 'llama3') {
        modelId = 'llama-3-13b'
        promtNmae = 'llama-3-13b'
        url = 'https://api.llm.aminer.cn/v1/chat/completions'
    }

    console.log('modelId', modelId);
    let maxResults, minScore;
    const lowerCaseMesage = message.toLowerCase();

    if (lowerCaseMesage.startsWith('what')) {
        maxResults = 2;
        minScore = 0.22;
    } else if (lowerCaseMesage.startsWith('how')) {
        maxResults = 2;
        minScore = 0.25;
    }
}
//最大边际相关性(MMR) 的基本思想是同时考量查询与文档的相关度，以及文档之间的相似度。
//MMR 是解决检索冗余问题、提供多样性结果的一种简单高效的算法
/*首先加载有关蘑菇的文档，然后运行 MMR
算法，设置 fetch_k 参数，用来告诉向量数据库我们最终需要 k 个结果返回。fetch_k=3 ，也就是我们最
初获取 3 个文档，k=2 表示返回最不同的 2 个文档

当向量数据库中存在相同的文档
时，而用户的问题又与这些重复的文档高度相关时，向量数据库会出现返回重复文档的情况。现在我们
就可以运用Langchain的 max_marginal_relevance_search 来解决这个问题

BLUE 分数可用于衡量两段文本的相似程度
实际上有一种更好的方法，即使用 Prompt。您可以指定 Prompt，使用 Prompt 来比较由 LLM 自动生
成的客户服务代理响应与人工理想响应的匹配程度。
*/
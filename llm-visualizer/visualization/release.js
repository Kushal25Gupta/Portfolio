(() => {
  'use strict';
  const STEP_COPY = [
    ['Input tokens','Start with integer token IDs: the compact vocabulary representation that enters the LLM.'],
    ['Embeddings','Turn IDs into vectors and combine token meaning with positional information.'],
    ['Transformer block','Follow the normalized residual stream through attention and the feed-forward path.'],
    ['Technique plug-in','See exactly where this page changes standard minGPT and why the change matters.'],
    ['Prediction','Normalize the final state, score the vocabulary, and choose the next token.']
  ];
  const VARIABLE_ALIASES = {
    input:'idx',pos_input:'pos',tok:'tok',tok_emb:'tok',pos:'pos_emb',pos_emb:'pos_emb',sinenc:'pe',
    embadd:'x',emb_add:'x',posadd:'x',drop:'x',emb_drop:'x',ln1:'x_norm',ln2:'x_norm',lnf:'x',ln_f:'x',rms1:'rms',rms2:'rms',rmsf:'rms',
    qkv:'q, k, v',qkv_proj:'q, k, v',qkv_split:'q, k, v',qproj:'q',q_proj:'q',kv_proj:'k, v',reshape:'q, k, v',
    rope:'q, k',scores:'att',attn_scores:'att',mask:'att',causal_mask:'att',window:'sliding_mask',softmax:'att',attn_softmax:'att',attn_drop:'att',
    av:'y',attn_v:'y',merge:'y',head_merge:'y',kv_cache:'k, v',repeat_kv:'k, v',request_batch:'request_ids',prefix_pages:'shared',block_table:'block_tables',page_alloc:'page_id',physical_pages:'key_pages, value_pages',page_gather:'gathered_k, gathered_v',down:'c_new',cache:'c',up:'k, v',
    resid1:'x',resid2:'x',mlpup:'h',mlp_up:'h',gelu:'h',mlpdown:'mlp_out',mlpdn:'mlp_out',mlp_down:'mlp_out',mlp_drop:'mlp_out',swigate:'gate',swiup:'value',swiact:'mixed',swidown:'mlp_out',
    feature:'φ(q), φ(k)',kv_state:'kv_state',k_state:'k_state',state_read:'numerator',normalizer:'denominator',old_read:'retrieved',delta_error:'error',beta:'beta',correction:'correction',rank_one:'state',new_read:'y',decay:'decay',kda_decay:'decay',decay_apply:'state',state_write:'state',query_read:'y',chunk_decay:'cumulative_decay',chunk_prefill:'chunks',
    qdown:'q_low',qup:'q',mlagate:'gate',moedown:'z',moeup:'out',sharedexperts:'shared',shared_experts:'shared',routed_experts:'routed',situgate:'gate',situup:'value',situact:'mixed',situdown:'mlp_out',depth_query:'query',depth_scores:'depth_scores',depth_softmax:'depth_weights',depth_mix:'x',store:'depth_states',
    router:'route_prob',topk:'top_weight, top_expert',experts:'expert(z[mask])',weighted:'out',tile:'s_ij',online:'m_new, l_new',accum:'acc',
    draft_propose:'draft_sequence',draft_sample:'token, q',target_verify:'target_logits',target_probs:'target_probs',acceptance:'acceptance',rejection:'correction, replacement',bonus:'bonus',commit:'idx',
    outliers:'activation_max',smooth_scale:'smooth_scale',act_quant:'x_int, x_scale',weight_quant:'w_int, w_scale',quant_error:'q, scale',qkv_quant:'accumulator',dequant:'output',merge_quant:'output',qmlpup:'h',qmlpdown:'mlp_out',qhead:'logits',
    head:'logits',lm_head:'logits',argmax:'idx_next',gen:'idx_next',final_out:'idx_next'
  };
  const PARAMETER_GUIDE = [
    [/vocab/, 'The number of distinct token IDs the model can represent. It sets the size of both the lookup table and the final prediction space.', 'Token embedding · LM head · vocabulary logits'],
    [/block.?style|modern/, 'Selects the feed-forward and normalization design used inside every Transformer block, including classic GELU, SwiGLU, and learnable-beta SiTU.', 'Normalization · feed-forward gating · Transformer block FLOPs'],
    [/decay.?mode/, 'Selects one decay value per head or a separate decay for every state channel.', 'Recurrent memory retention · channel selectivity'],
    [/chunk.?size/, 'Controls how many recurrent updates are reorganized into one parallel prefill block. Larger chunks expose more matrix work to the accelerator.', 'Prefill parallelism · temporary working memory'],
    [/residual.?style|stored.?blocks|attnres.?interval/, 'Controls learned retrieval across stored model-depth representations.', 'Depth memory · residual mixing'],
    [/shared.?experts?/, 'Sets how many always-on experts process every token in addition to sparsely routed experts.', 'Common expert capacity · per-token expert cost'],
    [/block.?size|context/, 'The maximum supported context length. It caps how many token positions can participate in one model window.', 'Position embeddings · causal mask · cache capacity'],
    [/n.?layer|layers?/, 'The number of transformer blocks applied in sequence. More layers add depth, parameters, and repeated computation.', 'Transformer stack · residual stream depth'],
    [/kv.?heads?|nkv/, 'The number of key/value heads shared by the query heads. Fewer KV heads reduce cache memory and memory bandwidth.', 'K/V projections · grouped-query attention · KV cache'],
    [/n.?head|heads?/, 'The number of parallel attention heads. The model width is split across these heads, changing the feature width handled by each head.', 'Multi-head attention · Q/K/V reshape · head dimension'],
    [/n.?embd|embedding|hidden/, 'The width of every token representation carried through the network. It is the model’s central feature dimension.', 'Embeddings · residual stream · attention and MLP projections'],
    [/input.?text/, 'The demonstration text converted into token IDs. It changes the example sequence flowing through the visualization, not the learned architecture.', 'Input tokens · displayed sequence length'],
    [/seq|sequence/, 'The number of token positions processed together. Attention work and score storage grow strongly with this value.', 'Token axis · attention matrix · positional encoding · cache length'],
    [/batch/, 'The number of independent sequences processed in parallel. It multiplies activation and cache memory without changing model structure.', 'Every activation tensor · runtime memory'],
    [/gen.?step|cache.?step/, 'The simulated autoregressive decoding step. It determines how much previous context is already stored before the current token.', 'Cached sequence length · current attention query'],
    [/kv.?cache|cache/, 'Keeps previously computed keys and values between generation steps so the model only processes the newest token.', 'Autoregressive attention · K/V state · decoding speed'],
    [/tokens.?\s*\/\s*page|page.?tokens|block.?tokens/, 'The number of token positions stored in one physical KV page. Smaller pages reduce last-page waste but require larger block tables and more page-management metadata.', 'Logical KV blocks · physical GPU pages · internal fragmentation'],
    [/draft.?tokens|draft.?steps|proposal/, 'The number of sequential tokens proposed by the small draft model before the target model verifies the proposed span in one call. Larger values offer more possible progress per target pass but risk wasting more draft work after an early rejection.', 'Draft proposal loop · target verification span · acceptance opportunities'],
    [/weight.?precision|weight.?mode|quant/, 'Selects how linear weights are represented. FP16 keeps floating weights; INT8 and INT4 reduce storage and bandwidth while introducing rounding and possible clipping error.', 'Q/K/V projections · attention output · MLP matrices · LM head'],
    [/window/, 'The local attention span. Each query can see only itself and the preceding positions inside this window.', 'Sliding attention mask · visible context · attention cost'],
    [/latent|d_c|\bdc\b/, 'The width of the compressed latent used to reconstruct keys and values. Smaller values save cache memory but create a tighter information bottleneck.', 'MLA down-projection · latent cache · K/V reconstruction'],
    [/block.?q|\bbq\b/, 'The number of query rows processed in one FlashAttention tile. It changes the working-set schedule, not the mathematical result.', 'FlashAttention query tiling · on-chip memory'],
    [/block.?k|\bbk\b/, 'The number of key/value rows processed in one FlashAttention tile. It controls how the key/value sequence is streamed through each query tile.', 'FlashAttention K/V tiling · on-chip memory'],
    [/base|theta|θ/, 'The frequency base used by sinusoidal or rotary position features. It controls how quickly positional frequencies change across feature pairs.', 'Positional encoding · RoPE rotations · long-range phase'],
    [/experts?/, 'The number of independent feed-forward expert networks available to the router. It increases parameter capacity without activating every expert.', 'MoE router output · expert MLP bank'],
    [/top.?k/, 'The number of experts selected for each token. It directly controls routing sparsity and expert computation per token.', 'MoE routing · active experts · sparse compute']
  ];
  const MATH_FORMULAS = [
    {ids:['input'],html:'<i>X</i> = [x<sub>b,t</sub>] ∈ ℕ<sup>B×T</sup>',note:'The input is an integer matrix: one vocabulary index for every batch item and token position.'},
    {ids:['pos_input'],html:'p<sub>t</sub> = t,&nbsp; t ∈ {0,…,T−1}',note:'Position indices enumerate the token axis before a positional lookup or rotation.'},
    {ids:['tok','tok_emb'],html:'<i>H</i><sup>tok</sup><sub>b,t</sub> = <i>W</i><sub>E</sub>[x<sub>b,t</sub>]',note:'This is a table lookup: the token ID selects one learned row from the embedding matrix.'},
    {ids:['pos','pos_emb'],html:'<i>H</i><sup>pos</sup><sub>t</sub> = <i>W</i><sub>P</sub>[t]',note:'A learned position index selects one row from the positional embedding table.'},
    {ids:['sinenc'],html:'PE<sub>p,2i</sub> = sin(p / θ<sup>2i/d</sup>),&nbsp;&nbsp; PE<sub>p,2i+1</sub> = cos(p / θ<sup>2i/d</sup>)',note:'Every position receives sine/cosine features at geometrically spaced frequencies.'},
    {ids:['embadd','emb_add','posadd'],html:'<i>H</i><sub>0</sub> = <i>H</i><sup>tok</sup> + <i>H</i><sup>pos</sup>',note:'Token meaning and position are combined by element-wise addition with broadcasting over the batch.'},
    {ids:['drop','emb_drop','mlp_drop','attn_drop'],html:'<i>Y</i> = Dropout<sub>p</sub>(<i>X</i>) = <span class="release-frac"><span><i>M</i> ⊙ <i>X</i></span><span>1 − p</span></span>,&nbsp; M<sub>i</sub> ∼ Bernoulli(1−p)',note:'During training, a Bernoulli mask removes activations and rescales the survivors; inference uses the identity.'},
    {ids:['ln1','ln2','lnf','ln_f'],html:'LN(<i>x</i>) = γ ⊙ <span class="release-frac"><span><i>x</i> − μ(<i>x</i>)</span><span>√(σ²(<i>x</i>) + ε)</span></span> + β',note:'LayerNorm standardizes each token across its feature dimension, then applies learned scale and bias.'},
    {ids:['rms1','rms2','rmsf'],html:'RMSNorm(<i>x</i>) = γ ⊙ <span class="release-frac"><span><i>x</i></span><span>√(mean(<i>x</i>²) + ε)</span></span>',note:'RMSNorm scales each token by its root-mean-square magnitude without subtracting the feature mean.'},
    {ids:['qkv','qkv_proj','qkv_split'],html:'<i>Q</i> = <i>XW</i><sub>Q</sub> + b<sub>Q</sub>,&nbsp; <i>K</i> = <i>XW</i><sub>K</sub> + b<sub>K</sub>,&nbsp; <i>V</i> = <i>XW</i><sub>V</sub> + b<sub>V</sub>',note:'Three learned matrix multiplications create query, key, and value views of every token.'},
    {ids:['qproj','q_proj'],html:'<i>Q</i> = <i>XW</i><sub>Q</sub> + b<sub>Q</sub>',note:'A learned linear projection maps the residual-stream features into query features.'},
    {ids:['kv_proj'],html:'<i>K</i> = <i>XW</i><sub>K</sub>,&nbsp; <i>V</i> = <i>XW</i><sub>V</sub>,&nbsp; K,V ∈ ℝ<sup>B×T×H<sub>kv</sub>d<sub>h</sub></sup>',note:'MQA/GQA projects fewer key/value heads than query heads, reducing parameters and cache bandwidth.'},
    {ids:['reshape'],html:'<i>Q</i> ∈ ℝ<sup>B×T×C</sup> → <i>Q</i><sup>(h)</sup> ∈ ℝ<sup>B×H×T×d<sub>h</sub></sup>,&nbsp; d<sub>h</sub> = C/H',note:'Reshaping exposes the head axis; no arithmetic is performed and the number of elements is unchanged.'},
    {ids:['rope'],html:'<span class="release-matrix">[ q′<sub>2i</sub><br>q′<sub>2i+1</sub> ]</span> = <span class="release-matrix">[ cos(pθ<sub>i</sub>)&nbsp; −sin(pθ<sub>i</sub>)<br>sin(pθ<sub>i</sub>)&nbsp;&nbsp; cos(pθ<sub>i</sub>) ]</span> <span class="release-matrix">[ q<sub>2i</sub><br>q<sub>2i+1</sub> ]</span>',note:'RoPE multiplies each adjacent feature pair in Q and K by a position-dependent 2D rotation matrix.'},
    {ids:['scores','attn_scores','tile'],html:'<i>S</i> = <span class="release-frac"><span><i>QK</i><sup>T</sup></span><span>√d<sub>h</sub></span></span>',note:'Each score is a scaled dot product between one query vector and one key vector; FlashAttention computes the same product tile by tile.'},
    {ids:['mask','causal_mask'],html:'S̃<sub>ij</sub> = { S<sub>ij</sub> if j ≤ i;&nbsp; −∞ if j &gt; i }',note:'The causal mask replaces future-token scores by negative infinity so their softmax probability becomes zero.'},
    {ids:['window'],html:'S̃<sub>ij</sub> = { S<sub>ij</sub> if i−W &lt; j ≤ i;&nbsp; −∞ otherwise }',note:'Sliding-window attention keeps only causal keys inside the most recent W positions.'},
    {ids:['softmax','attn_softmax'],html:'<i>A</i><sub>ij</sub> = softmax(S̃<sub>i</sub>)<sub>j</sub> = <span class="release-frac"><span>e<sup>S̃<sub>ij</sub></sup></span><span>Σ<sub>k</sub> e<sup>S̃<sub>ik</sub></sup></span></span>',note:'Softmax normalizes every query row into non-negative attention weights that sum to one.'},
    {ids:['online'],html:'m′ = max(m, max<sub>j</sub> S<sub>j</sub>),&nbsp;&nbsp; ℓ′ = e<sup>m−m′</sup>ℓ + Σ<sub>j</sub>e<sup>S<sub>j</sub>−m′</sup>',note:'Online softmax updates the stable row maximum and denominator as each score tile arrives.'},
    {ids:['av','attn_v'],html:'<i>Y</i> = <i>AV</i>,&nbsp;&nbsp; y<sub>i</sub> = Σ<sub>j</sub> A<sub>ij</sub>v<sub>j</sub>',note:'This matrix multiplication forms each contextual token vector as a weighted sum of value vectors.'},
    {ids:['accum'],html:'<i>O</i>′ = e<sup>m−m′</sup><i>O</i> + e<sup>S−m′</sup><i>V</i>,&nbsp;&nbsp; <i>Y</i> = <i>O</i>′/ℓ′',note:'FlashAttention rescales the previous accumulator, adds the current value tile, and normalizes only after all tiles.'},
    {ids:['merge','head_merge'],html:'<i>Y</i> = Concat(Y<sup>(1)</sup>,…,Y<sup>(H)</sup>) <i>W</i><sub>O</sub> + b<sub>O</sub>',note:'Head outputs are concatenated and multiplied by the learned output projection.'},
    {ids:['kv_cache'],html:'<i>K</i><sub>1:t</sub> = Concat(<i>K</i><sub>1:t−1</sub>, k<sub>t</sub>),&nbsp; <i>V</i><sub>1:t</sub> = Concat(<i>V</i><sub>1:t−1</sub>, v<sub>t</sub>)',note:'Generation appends only the new key and value; previously computed states are reused exactly.'},
    {ids:['repeat_kv'],html:'<i>K</i><sup>(h)</sup> = K<sup>(⌊h/r⌋)</sup><sub>kv</sub>,&nbsp; <i>V</i><sup>(h)</sup> = V<sup>(⌊h/r⌋)</sup><sub>kv</sub>,&nbsp; r = H/H<sub>kv</sub>',note:'Each shared KV head is broadcast to a group of query heads without learning another projection.'},
    {ids:['request_batch'],html:'𝓑 = {(r<sub>1</sub>, T<sub>1</sub>), …, (r<sub>R</sub>, T<sub>R</sub>)}',note:'A continuous batch contains active requests with different logical sequence lengths.'},
    {ids:['prefix_pages'],html:'N<sub>saved</sub> = (R − 1) ⌊P / b⌋',note:'If R requests share a prefix of P tokens, each complete prefix page can be referenced once instead of copied R times.'},
    {ids:['block_table'],html:'page(i) = table<sub>r</sub>[⌊i / b⌋],&nbsp;&nbsp; offset(i) = i mod b',note:'The block table maps logical token position i to a physical page and an offset inside that page.'},
    {ids:['page_alloc'],html:'N<sub>pages,r</sub> = ⌈T<sub>r</sub> / b⌉',note:'A request receives one additional physical page only when its current page has no free token slot.'},
    {ids:['physical_pages'],html:'W<sub>r</sub> = b⌈T<sub>r</sub>/b⌉ − T<sub>r</sub>,&nbsp;&nbsp; 0 ≤ W<sub>r</sub> &lt; b',note:'Only the final page of a request can be partially empty, so internal fragmentation is bounded by fewer than b token slots per unshared tail.'},
    {ids:['page_gather'],html:'K<sub>r</sub> = Concat(K[table<sub>r</sub>[0]], …, K[table<sub>r</sub>[n−1]])[:T<sub>r</sub>]',note:'Physical pages are followed in block-table order and exposed to attention as one logical KV sequence.'},
    {ids:['down'],html:'<i>C</i> = <i>XW</i><sub>D</sub> + b<sub>D</sub>,&nbsp; C ∈ ℝ<sup>B×T×d<sub>c</sub></sup>',note:'MLA compresses the key/value state into a low-rank latent using a learned down-projection.'},
    {ids:['cache'],html:'<i>C</i><sub>1:t</sub> = Concat(<i>C</i><sub>1:t−1</sub>, c<sub>t</sub>)',note:'The MLA cache stores the compressed latent sequence rather than full per-head keys and values.'},
    {ids:['up'],html:'<i>K</i> = <i>CW</i><sup>U</sup><sub>K</sub>,&nbsp;&nbsp; <i>V</i> = <i>CW</i><sup>U</sup><sub>V</sub>',note:'Learned up-projections reconstruct the key and value features from the cached latent only when needed.'},
    {ids:['feature'],html:'φ(<i>x</i>) = ELU(<i>x</i>) + 1',note:'A positive feature map lets the attention numerator and denominator be accumulated associatively.'},
    {ids:['kv_state','rank_one','state_write'],html:'<i>S</i><sub>t</sub> = <i>S</i><sub>t−1</sub> + k<sub>t</sub> ⊗ v<sub>t</sub>',note:'The recurrent fast-weight state receives a rank-one key-value update and stays fixed in size during decoding.'},
    {ids:['old_read','delta_error','correction'],html:'δ<sub>t</sub> = β<sub>t</sub>(v<sub>t</sub> − <i>S</i><sub>t−1</sub>k<sub>t</sub>)',note:'The delta rule corrects the value currently associated with the key instead of blindly adding another value.'},
    {ids:['decay','kda_decay','decay_apply','chunk_decay'],html:'<i>S</i><sub>t</sub> = α<sub>t</sub> ⊙ <i>S</i><sub>t−1</sub> + β<sub>t</sub>k<sub>t</sub> ⊗ δ<sub>t</sub>',note:'Learned decay forgets globally per head or selectively per channel before the targeted delta update.'},
    {ids:['qdown','qup','q_lora'],html:'<i>Q</i> = (<i>XW</i><sub>DQ</sub>)<i>W</i><sub>UQ</sub>',note:'Query LoRA replaces a full query projection with a learned low-rank down/up pair.'},
    {ids:['mlagate'],html:'<i>Y</i><sub>gated</sub> = <i>Y</i> ⊙ σ(<i>XW</i><sub>g</sub>)',note:'Gated MLA modulates every projected attention-output channel before it returns to the residual stream.'},
    {ids:['moedown','moeup','latent_down','latent_up'],html:'<i>Z</i> = <i>XW</i><sub>D</sub>,&nbsp; <i>Y</i> = MoE(<i>Z</i>)<i>W</i><sub>U</sub>',note:'LatentMoE runs shared and routed experts inside a compressed feature space.'},
    {ids:['sharedexperts','shared_experts'],html:'<i>Y</i><sub>shared</sub> = Σ<sub>e=1</sub><sup>S</sup> E<sub>e</sub>(<i>Z</i>)',note:'Shared experts always run and supply common capacity independently of sparse routing.'},
    {ids:['situgate','situup','situact','situdown','situ'],html:'<i>H</i> = g ⊙ σ(β ⊙ g) ⊙ u',note:'SiTU uses split gate and value projections with a learned per-feature beta controlling gate curvature.'},
    {ids:['depth_scores','depth_softmax','depth_mix','attnres'],html:'<i>R</i><sub>ℓ</sub> = Σ<sub>j&lt;ℓ</sub> softmax(q<sub>ℓ</sub>k<sub>j</sub>) v<sub>j</sub>',note:'Attention Residuals normalize a learned mixture across stored model depth, distinct from token attention across positions.'},
    {ids:['resid1','resid2'],html:'<i>X</i><sub>out</sub> = <i>X</i><sub>in</sub> + <i>F</i>(Norm(<i>X</i><sub>in</sub>))',note:'The sublayer output is added element-wise to the unchanged residual stream after the selected normalization.'},
    {ids:['mlpup','mlp_up'],html:'<i>U</i> = <i>XW</i><sub>1</sub> + b<sub>1</sub>',note:'The first feed-forward matrix multiplication expands each token from model width to the wider MLP space.'},
    {ids:['gelu'],html:'GELU(<i>x</i>) ≈ <span class="release-frac"><span><i>x</i></span><span>2</span></span>[1 + tanh(√(2/π)(x + 0.044715x³))]',note:'GELU gates every expanded feature with the smooth approximation used by GPT-style models.'},
    {ids:['mlpdown','mlpdn','mlp_down'],html:'<i>M</i> = GELU(<i>U</i>) <i>W</i><sub>2</sub> + b<sub>2</sub>',note:'The second feed-forward matrix multiplication compresses the activated features back to model width.'},
    {ids:['swigate'],html:'<i>G</i> = SiLU(<i>XW</i><sub>g</sub>)',note:'The first SwiGLU projection is passed through SiLU to create an input-dependent gate.'},
    {ids:['swiup'],html:'<i>U</i> = <i>XW</i><sub>u</sub>',note:'A parallel learned projection creates the value features that the gate will modulate.'},
    {ids:['swiact'],html:'<i>H</i> = <i>G</i> ⊙ <i>U</i>,&nbsp;&nbsp; SiLU(g) = gσ(g)',note:'SwiGLU multiplies the SiLU gate and value branch element by element.'},
    {ids:['swidown'],html:'<i>M</i> = <i>HW</i><sub>d</sub>',note:'The down projection returns the gated hidden representation to the residual-stream width.'},
    {ids:['router'],html:'p(e | x) = softmax(<i>xW</i><sub>R</sub>)<sub>e</sub>',note:'The router multiplies each token by a learned gating matrix and normalizes the expert scores.'},
    {ids:['topk'],html:'𝒯(x) = TopK(p(·|x), k),&nbsp;&nbsp; p̃<sub>e</sub> = <span class="release-frac"><span>p<sub>e</sub></span><span>Σ<sub>j∈𝒯(x)</sub>p<sub>j</sub></span></span>',note:'Top-k keeps only the strongest expert routes and renormalizes their weights.'},
    {ids:['experts'],html:'<i>E</i><sub>e</sub>(x) = <i>W</i><sub>2,e</sub> GELU(<i>W</i><sub>1,e</sub>x + b<sub>1,e</sub>) + b<sub>2,e</sub>',note:'Each selected expert is an independent two-layer feed-forward network.'},
    {ids:['weighted'],html:'<i>y</i> = Σ<sub>e∈𝒯(x)</sub> p̃<sub>e</sub> E<sub>e</sub>(x)',note:'The MoE output is the router-weighted sum of the selected expert outputs.'},
    {ids:['head','lm_head'],html:'<i>Z</i> = <i>XW</i><sub>vocab</sub> + b,&nbsp; Z ∈ ℝ<sup>B×T×V</sup>',note:'The language-model head multiplies each hidden vector by the vocabulary projection to produce one logit per token.'},
    {ids:['argmax','gen','final_out'],html:'<i>p</i> = softmax(<i>z</i>),&nbsp;&nbsp; x<sub>t+1</sub> = arg max<sub>v</sub> p<sub>v</sub>',note:'The displayed greedy decoder converts logits to probabilities and selects the highest-probability vocabulary index.'},
    {ids:['draft_propose'],html:'ŷ<sub>i</sub> ∼ q<sub>i</sub>(· | x, ŷ<sub>&lt;i</sub>),&nbsp;&nbsp; i = 1,…,γ',note:'The draft model proposes γ tokens sequentially and saves the probability distribution used for each proposal.'},
    {ids:['draft_sample'],html:'q<sub>i</sub> = softmax(z<sup>draft</sup><sub>i</sub>),&nbsp;&nbsp; ŷ<sub>i</sub> ∼ q<sub>i</sub>',note:'Each draft logit vector becomes a probability distribution from which one temporary token is sampled.'},
    {ids:['target_verify'],html:'(z<sup>target</sup><sub>1</sub>,…,z<sup>target</sup><sub>γ+1</sub>) = Target(x, ŷ<sub>1:γ</sub>)',note:'One target-model forward call produces verification logits for every proposal plus a possible bonus position.'},
    {ids:['target_probs'],html:'p<sub>i</sub> = softmax(z<sup>target</sup><sub>i</sub>),&nbsp;&nbsp; i = 1,…,γ+1',note:'Target logits are normalized into the distributions that define exact acceptance, correction, and bonus sampling.'},
    {ids:['acceptance'],html:'a<sub>i</sub> = min(1, p<sub>i</sub>(ŷ<sub>i</sub>) / q<sub>i</sub>(ŷ<sub>i</sub>))',note:'Proposal i is accepted with the target-to-draft probability ratio, capped at one.'},
    {ids:['rejection'],html:'p′<sub>i</sub>(v) = <span class="release-frac"><span>max(0, p<sub>i</sub>(v) − q<sub>i</sub>(v))</span><span>Σ<sub>u</sub> max(0, p<sub>i</sub>(u) − q<sub>i</sub>(u))</span></span>',note:'After the first rejection, a replacement is sampled from the normalized positive difference between target and draft distributions.'},
    {ids:['bonus'],html:'x<sub>bonus</sub> ∼ p<sub>γ+1</sub>&nbsp;&nbsp; if all γ proposals are accepted',note:'A fully accepted round emits one additional target token, so one target pass can advance by γ+1 tokens.'},
    {ids:['commit'],html:'x ← x ⊕ accepted-prefix ⊕ {correction or bonus}',note:'Only verified tokens are committed to the decoding prefix before the next speculative round.'},
    {ids:['outliers'],html:'a<sub>j</sub> = max<sub>tokens</sub> |X<sub>·,j</sub>|,&nbsp;&nbsp; w<sub>j</sub> = max<sub>outputs</sub> |W<sub>·,j</sub>|',note:'Calibration records the largest activation and weight magnitude for every input channel.'},
    {ids:['smooth_scale'],html:'s<sub>j</sub> = a<sub>j</sub><sup>α</sup> / w<sub>j</sub><sup>1−α</sup>,&nbsp;&nbsp; X′<sub>j</sub> = X<sub>j</sub>/s<sub>j</sub>,&nbsp;&nbsp; W′<sub>j</sub> = W<sub>j</sub>s<sub>j</sub>',note:'SmoothQuant reduces activation outliers by moving channel magnitude into weights while preserving X′W′ᵀ = XWᵀ.'},
    {ids:['act_quant'],html:'Q<sub>8</sub>(x) = clip(round(x/Δ<sub>x</sub>), −127, 127)',note:'The SmoothQuant path maps smoothed activations to signed INT8 codes; the FP16 mode bypasses this operation.'},
    {ids:['weight_quant'],html:'Q<sub>b</sub>(W) = clip(round(W/Δ<sub>w</sub>), −(2<sup>b−1</sup>−1), 2<sup>b−1</sup>−1)<br>Memory(P,b) = Pb/8 bytes,&nbsp;&nbsp; compression vs FP16 = 16/b',note:'INT8 and INT4 use symmetric integer codes. Packed b-bit weights require b bits per parameter before small scale and metadata overheads; FP16 bypasses integer coding.'},
    {ids:['quant_error'],html:'|x − ΔQ<sub>b</sub>(x)| ≤ Δ/2&nbsp;&nbsp; when x is not clipped',note:'Rounding error is bounded by half a quantization step away from clipping; fewer bits generally require a larger step for the same range.'},
    {ids:['qkv_quant','merge_quant','qmlpup','qmlpdown','qhead'],html:'A<sub>int</sub> = X<sub>int</sub>W<sub>int</sub><sup>T</sup>',note:'The low-precision kernel multiplies integer activation and weight codes and accumulates their products in a wider integer type.'},
    {ids:['dequant'],html:'Y ≈ Δ<sub>x</sub>A<sub>int</sub>Δ<sub>w</sub> + b',note:'Activation and per-channel weight scales convert the integer accumulator back to the floating residual stream.'}
  ];
  const FORMULA_EXPLANATIONS = [
    {ids:['input'],parts:[['X','The complete batch of token IDs entering the model.'],['xₑ,ₜ','The token ID at batch item b and sequence position t.'],['B','The number of independent sequences in the batch.'],['T','The number of token positions in each sequence.'],['ℕ','The entries are non-negative integer vocabulary indices.']]},
    {ids:['pos_input'],parts:[['pₜ','The position assigned to token t.'],['t','The current zero-based token index.'],['T − 1','The index of the final token in the sequence.']]},
    {ids:['tok','tok_emb'],parts:[['Wᴇ','The learned token-embedding table, with one row per vocabulary item.'],['xₑ,ₜ','The vocabulary ID used to select a row from Wᴇ.'],['Hᵗᵒᵏ','The resulting token-meaning vector carried into the model.'],['[ ]','Square brackets mean row lookup, not matrix multiplication.']]},
    {ids:['pos','pos_emb'],parts:[['Wᴘ','The learned table of position vectors.'],['t','The token position used to select a row.'],['Hᵖᵒˢ','The position vector added to the token representation.']]},
    {ids:['sinenc'],parts:[['PEₚ,ᵢ','One positional-encoding value for position p and feature i.'],['p','The token position.'],['2i and 2i+1','The paired even and odd feature dimensions.'],['θ','The frequency base controlling the range of positional wavelengths.'],['d','The embedding width. It determines how frequencies are spread across features.'],['sin / cos','A paired periodic signal that gives every position a distinctive pattern.']]},
    {ids:['embadd','emb_add','posadd'],parts:[['H₀','The first residual-stream representation.'],['Hᵗᵒᵏ','The token-meaning vectors.'],['Hᵖᵒˢ','The position vectors.'],['+','Element-wise addition; the position vector is broadcast across the batch.']]},
    {ids:['drop','emb_drop','mlp_drop','attn_drop'],parts:[['X / Y','The activation before and after dropout.'],['p','The probability that an activation is removed during training.'],['M','A random binary mask sampled independently for the activations.'],['⊙','Element-wise multiplication between the mask and X.'],['1 − p','The survival probability; dividing by it preserves the expected activation scale.'],['Bernoulli','The probability distribution that produces each zero-or-one mask value.']]},
    {ids:['ln1','ln2','lnf','ln_f'],parts:[['x','The feature vector for one token.'],['μ(x)','The mean of that token’s features.'],['σ²(x)','The variance of that token’s features.'],['ε','A small constant that prevents division by zero.'],['γ / β','Learned per-feature scale and bias.'],['LN','Layer Normalization: center, scale to unit variance, then apply γ and β.']]},
    {ids:['rms1','rms2','rmsf'],parts:[['x','The feature vector for one token.'],['mean(x²)','The average squared feature magnitude, computed without mean-centering.'],['√','Converts mean-square magnitude into root-mean-square magnitude.'],['ε','A small constant that prevents division by zero.'],['γ','A learned per-feature scale.'],['RMSNorm','Root Mean Square Layer Normalization. It controls magnitude while preserving the feature mean.']]},
    {ids:['qkv','qkv_proj','qkv_split'],parts:[['X','The normalized residual-stream activations.'],['WQ, WK, WV','Three learned projection matrices.'],['bQ, bK, bV','Learned bias vectors for the projections.'],['Q','Queries: what each token is looking for.'],['K','Keys: what each token can be matched against.'],['V','Values: the information each token can contribute.']]},
    {ids:['qproj','q_proj'],parts:[['X','The input token representations.'],['WQ','The learned query-projection matrix.'],['bQ','The learned query bias.'],['Q','The query features produced for all attention heads.']]},
    {ids:['kv_proj'],parts:[['WK / WV','The learned key and value projection matrices.'],['K / V','The projected key and value features.'],['Hkv','The number of stored key/value heads. MQA and GQA use fewer than the query-head count.'],['dₕ','The feature width of one attention head.'],['B / T','Batch size and sequence length.']]},
    {ids:['reshape'],parts:[['B','Batch size.'],['T','Number of token positions.'],['C','The original model feature width.'],['H','The number of attention heads.'],['dₕ = C/H','The feature width assigned to each head.'],['→','A reshape and transpose only; values are reorganized without arithmetic.']]},
    {ids:['rope'],parts:[['q₂ᵢ, q₂ᵢ₊₁','One adjacent pair of query features; the same rotation is applied to keys.'],['p','The token position controlling the rotation angle.'],['θᵢ','The frequency assigned to feature pair i.'],['sin / cos','The components of the two-dimensional rotation matrix.'],['q′','The rotated feature pair used by attention.'],['RoPE','Rotary Position Embedding. It encodes relative position by rotating Q and K rather than adding a vector.']]},
    {ids:['scores','attn_scores','tile'],parts:[['Q','The query vectors.'],['Kᵀ','The key vectors transposed so each query is compared with every key.'],['QKᵀ','All query-key dot products.'],['dₕ','The width of one head.'],['√dₕ','The scale factor that keeps large dot products from making softmax too sharp.'],['S','The resulting attention-score matrix.']]},
    {ids:['mask','causal_mask'],parts:[['Sᵢⱼ','The original score from query position i to key position j.'],['S̃ᵢⱼ','The score after applying the causal mask.'],['j ≤ i','The key is at the current or an earlier position, so the score is kept.'],['j > i','The key is in the future, so it must be hidden.'],['−∞','A blocked score; softmax converts it to probability zero.']]},
    {ids:['window'],parts:[['W','The maximum number of recent key positions visible to a query.'],['i','The current query position.'],['j','A candidate key position.'],['i−W < j ≤ i','The causal local window whose scores are retained.'],['−∞','The value assigned to every score outside the window.']]},
    {ids:['softmax','attn_softmax'],parts:[['S̃ᵢ','All masked scores for query i.'],['eˢ','Exponentiation that turns relative score differences into positive weights.'],['Σₖ','The sum over every allowed key position k.'],['Aᵢⱼ','The normalized attention weight from query i to key j.'],['softmax','A row-wise normalization that makes the attention weights non-negative and sum to one.']]},
    {ids:['online'],parts:[['Sⱼ','Scores in the current FlashAttention tile.'],['m / m′','The previous and updated maximum score for numerical stability.'],['ℓ / ℓ′','The previous and updated softmax denominator.'],['eᵐ⁻ᵐ′','The factor that rescales previously accumulated values after the maximum changes.'],['Σⱼ','The contribution from all scores in the current tile.']]},
    {ids:['av','attn_v'],parts:[['A','The normalized attention weights.'],['V','The value vectors that carry token information.'],['Aᵢⱼ vⱼ','The contribution of value j to output token i.'],['Σⱼ','The weighted contributions summed across all visible keys.'],['Y','The contextualized output vectors.']]},
    {ids:['accum'],parts:[['O / O′','The previous and updated unnormalized output accumulator.'],['m / m′','The previous and updated stable row maximum.'],['S','The current tile of attention scores.'],['V','The value vectors in the current tile.'],['ℓ′','The completed online-softmax denominator.'],['Y','The final normalized attention output.']]},
    {ids:['merge','head_merge'],parts:[['Y⁽ʰ⁾','The output from attention head h.'],['Concat','Joins all head outputs along the feature axis.'],['Wₒ','The learned output-projection matrix that mixes information across heads.'],['bₒ','The learned output bias.'],['Y','The model-width attention result returned to the residual stream.']]},
    {ids:['kv_cache'],parts:[['K₁:ₜ₋₁ / V₁:ₜ₋₁','Keys and values already stored for earlier tokens.'],['kₜ / vₜ','The new key and value computed for the current token.'],['Concat','Appends the new state along the sequence axis.'],['K₁:ₜ / V₁:ₜ','The updated cache used by the next decoding step.']]},
    {ids:['repeat_kv'],parts:[['H','The number of query heads.'],['Hkv','The smaller number of stored key/value heads.'],['r = H/Hkv','How many query heads share each KV head.'],['h','The current query-head index.'],['⌊h/r⌋','Selects the shared KV head assigned to query head h.'],['K⁽ʰ⁾ / V⁽ʰ⁾','The broadcast key and value view for that query head.']]},
    {ids:['request_batch'],parts:[['𝓑','The active continuous batch.'],['r','A request identifier.'],['R','The number of active requests.'],['Tᵣ','The current logical KV length of request r.']]},
    {ids:['prefix_pages'],parts:[['N saved','The number of physical page allocations avoided through sharing.'],['R − 1','Every request after the first can reuse the stored prefix pages.'],['P','The number of tokens in the identical prefix.'],['b','The number of token slots in one page.'],['⌊P/b⌋','Only complete prefix pages are shared safely without copying a writable tail page.']]},
    {ids:['block_table'],parts:[['i','A logical token position in request r.'],['b','The fixed number of token slots in one page.'],['⌊i/b⌋','The logical block index containing token i.'],['tableᵣ','Request r’s mapping from logical blocks to physical page IDs.'],['i mod b','The token offset inside the selected physical page.']]},
    {ids:['page_alloc'],parts:[['Tᵣ','The current number of cached tokens for request r.'],['b','The capacity of one physical page in tokens.'],['⌈Tᵣ/b⌉','The number of pages needed to hold the request without reserving its maximum possible length.']]},
    {ids:['physical_pages'],parts:[['Wᵣ','Unused token slots in request r’s last allocated page.'],['b⌈Tᵣ/b⌉','The total token capacity allocated to request r.'],['Tᵣ','The token slots that contain valid K/V entries.'],['0 ≤ Wᵣ < b','The last-page waste is always smaller than one full page.']]},
    {ids:['page_gather'],parts:[['tableᵣ','The ordered physical page IDs for request r.'],['K[page]','The key tensor stored in one physical GPU page.'],['Concat','Joins pages in logical request order.'],['[:Tᵣ]','Removes unused slots from the final page.'],['Kᵣ','The logical key sequence read by attention; values are gathered the same way.']]},
    {ids:['down'],parts:[['X','The model-width activation entering MLA compression.'],['Wᴅ / bᴅ','The learned down-projection matrix and bias.'],['C','The compressed latent representation.'],['dᶜ','The latent width, usually much smaller than full per-head K/V state.'],['B / T','Batch size and sequence length.']]},
    {ids:['cache'],parts:[['C₁:ₜ₋₁','Compressed latents already stored for previous tokens.'],['cₜ','The compressed latent for the newest token.'],['Concat','Appends the new latent along the sequence axis.'],['C₁:ₜ','The updated compact MLA cache.']]},
    {ids:['up'],parts:[['C','The compressed MLA latent.'],['WᵁK / WᵁV','Learned up-projection matrices for reconstructing keys and values.'],['K / V','The reconstructed key and value features used by attention.']]},
    {ids:['resid1','resid2'],parts:[['Xᵢₙ','The unchanged residual-stream input.'],['Norm','The selected normalization, LayerNorm or RMSNorm, applied before the sublayer.'],['F','The attention or MLP transformation performed by this sublayer.'],['+','Element-wise residual addition.'],['Xₒᵤₜ','The combined representation passed to the next stage.']]},
    {ids:['mlpup','mlp_up'],parts:[['X','The model-width token representation.'],['W₁','The first learned MLP matrix, usually expanding the feature width.'],['b₁','The learned expansion bias.'],['U','The expanded pre-activation features sent to GELU.']]},
    {ids:['gelu'],parts:[['GELU','Gaussian Error Linear Unit, the smooth activation function used in GPT-style feed-forward layers.'],['x','One expanded MLP feature before activation.'],['x/2','The input-dependent scale at the front of the approximation.'],['tanh','A smooth squashing function bounded between −1 and 1.'],['√(2/π)','A fixed normalization constant from the Gaussian approximation.'],['0.044715x³','A cubic correction that makes the fast tanh formula closely match exact GELU.'],['≈','The displayed expression is the common fast approximation rather than the exact Gaussian CDF form.']]},
    {ids:['mlpdown','mlpdn','mlp_down'],parts:[['U','The expanded features from the first MLP projection.'],['GELU(U)','The expanded features after smooth nonlinear gating.'],['W₂','The learned matrix that projects the wide representation back to model width.'],['b₂','The learned output bias.'],['M','The MLP output returned to the residual stream.']]},
    {ids:['swigate'],parts:[['X','The normalized residual-stream input.'],['Wg','The learned gate-projection matrix.'],['SiLU','Sigmoid Linear Unit: x multiplied by sigmoid(x).'],['G','The activated gate controlling feature flow.']]},
    {ids:['swiup'],parts:[['X','The same normalized input sent to the gate branch.'],['Wu','The parallel learned value-projection matrix.'],['U','The candidate hidden features before gating.']]},
    {ids:['swiact'],parts:[['G','The SiLU-activated gate branch.'],['U','The parallel value branch.'],['⊙','Element-wise multiplication.'],['σ','The logistic sigmoid function.'],['H','The gated hidden representation.']]},
    {ids:['swidown'],parts:[['H','The gated SwiGLU hidden features.'],['Wd','The learned down-projection matrix.'],['M','The model-width MLP output added to the residual stream.']]},
    {ids:['router'],parts:[['x','The token representation being routed.'],['Wᴿ','The learned router matrix with one output score per expert.'],['e','A candidate expert index.'],['softmax','Converts all expert scores into routing probabilities that sum to one.'],['p(e | x)','The probability of sending token x to expert e.']]},
    {ids:['topk'],parts:[['p(· | x)','The full probability distribution over experts for token x.'],['k','The number of experts allowed to process each token.'],['𝒱(x)','The set containing the k highest-probability experts.'],['p̃ₑ','Expert e’s probability after renormalizing only the selected routes.'],['Σ','The total probability mass of the selected experts.']]},
    {ids:['experts'],parts:[['Eₑ(x)','The output of expert e for token x.'],['W₁,ₑ / b₁,ₑ','That expert’s learned expansion matrix and bias.'],['GELU','The nonlinear activation inside the expert.'],['W₂,ₑ / b₂,ₑ','That expert’s learned projection back to model width.'],['e','The expert index; every expert has its own parameters.']]},
    {ids:['weighted'],parts:[['𝒱(x)','The selected top-k experts for token x.'],['p̃ₑ','The normalized router weight assigned to expert e.'],['Eₑ(x)','Expert e’s transformed token representation.'],['Σ','Adds the weighted outputs from all selected experts.'],['y','The final MoE output for the token.']]},
    {ids:['head','lm_head'],parts:[['X','The final normalized hidden states.'],['Wvocab','The learned projection with one output column per vocabulary item.'],['b','An optional learned vocabulary bias.'],['Z','The logits, or unnormalized scores, for every possible next token.'],['B / T / V','Batch size, sequence length, and vocabulary size.']]},
    {ids:['argmax','gen','final_out'],parts:[['z','The vocabulary logits for the position being decoded.'],['softmax','Converts logits into probabilities that sum to one.'],['pᵥ','The probability assigned to candidate vocabulary item v.'],['arg max','Returns the index v with the largest probability.'],['xₜ₊₁','The selected next-token ID appended to the sequence.']]},
    {ids:['draft_propose'],parts:[['x','The already committed decoding prefix.'],['γ','The configured number of draft proposals per round.'],['qᵢ','The draft model’s next-token distribution at proposal step i.'],['ŷᵢ','The token sampled from qᵢ.'],['ŷ<i','Draft tokens proposed before step i and used as temporary context.']]},
    {ids:['draft_sample'],parts:[['z draft','The draft model logits for one proposal position.'],['softmax','Converts draft logits into probabilities.'],['qᵢ','The saved draft distribution used later by the acceptance ratio.'],['∼','Sampling rather than taking a deterministic maximum.']]},
    {ids:['target_verify'],parts:[['Target','The full-quality model whose output distribution must be preserved.'],['x','The committed prefix.'],['ŷ₁:γ','All γ temporary draft tokens appended to the prefix.'],['z target','Target logits computed for each proposal and one following position.'],['γ + 1','The target produces one extra position for bonus sampling.']]},
    {ids:['target_probs'],parts:[['z target','Target-model verification logits.'],['pᵢ','The target distribution aligned with proposal position i.'],['γ + 1','The final distribution is reserved for the bonus token when every proposal is accepted.']]},
    {ids:['acceptance'],parts:[['pᵢ(ŷᵢ)','Probability the target assigns to the proposed token.'],['qᵢ(ŷᵢ)','Probability the draft assigned when it sampled that token.'],['p/q','The exact target-to-draft acceptance ratio.'],['min(1, ·)','Caps the acceptance probability at one.'],['aᵢ','Probability of accepting proposal i.']]},
    {ids:['rejection'],parts:[['v','A candidate replacement vocabulary token.'],['pᵢ(v)','Target probability for candidate v.'],['qᵢ(v)','Draft probability for the same candidate.'],['max(0, p−q)','Keeps only probability mass the target has beyond the draft.'],['Σ','Normalizes the remaining mass into a valid distribution.'],['p′ᵢ','Correction distribution sampled after rejection.']]},
    {ids:['bonus'],parts:[['pγ+1','The target distribution immediately after the final proposed token.'],['x bonus','One extra token sampled only after all γ proposals pass.'],['γ + 1','The maximum number of tokens committed by one successful round.']]},
    {ids:['commit'],parts:[['⊕','Append to the existing decoding prefix.'],['accepted prefix','Consecutive proposals accepted before the first rejection.'],['correction','Replacement sampled when a proposal fails.'],['bonus','Extra target token sampled when every proposal passes.']]},
    {ids:['outliers'],parts:[['X·,ⱼ','All calibration activations observed in input channel j.'],['W·,ⱼ','All weights connected to input channel j.'],['max |·|','The largest absolute magnitude in that channel.'],['aⱼ','Activation-channel maximum; unusually large values reveal outlier channels.'],['wⱼ','Weight-channel maximum used to balance the SmoothQuant transformation.']]},
    {ids:['smooth_scale'],parts:[['sⱼ','SmoothQuant scale for input channel j.'],['α','Migration strength between zero and one; SmoothQuant commonly calibrates this value.'],['aⱼ / wⱼ','Activation and weight channel maxima.'],['X′','Smoothed activations with reduced outlier magnitude.'],['W′','Rescaled weights carrying the migrated magnitude.'],['X′W′ᵀ = XWᵀ','The rescaling is exact before quantization because division and multiplication by s cancel.']]},
    {ids:['act_quant'],parts:[['x','Smoothed floating activation.'],['Δx','Activation scale converting real values into INT8 codes.'],['round','Chooses the nearest integer code.'],['clip','Restricts the code to the signed INT8 range.'],['Q8(x)','The activation code consumed by the integer matrix-multiplication kernel.']]},
    {ids:['weight_quant'],parts:[['W','Floating linear weight matrix before quantization.'],['b','Selected weight width: 8 or 4 for integer modes, and 16 for FP16 storage.'],['Δw','Per-output-channel weight reconstruction scale.'],['Qb(W)','Rounded and clipped integer weight codes used by INT8 or INT4 kernels.'],['P','Number of stored weight parameters.'],['Pb/8','Ideal packed weight bytes before scale and metadata overhead.'],['16/b','Ideal storage compression relative to FP16.']]},
    {ids:['quant_error'],parts:[['x','Original floating-point value.'],['Qb(x)','Rounded integer code.'],['ΔQb(x)','Reconstructed floating-point approximation.'],['Δ/2','Largest rounding error when the value lies inside the representable range.'],['clipped values','Out-of-range values can incur larger error because they saturate at the minimum or maximum code.']]},
    {ids:['qkv_quant','merge_quant','qmlpup','qmlpdown','qhead'],parts:[['X int','Quantized activation codes.'],['W int','Quantized weight codes.'],['W intᵀ','Weights transposed so input features align for the dot product.'],['A int','Wider integer accumulator containing sums of low-precision products.']]},
    {ids:['dequant'],parts:[['A int','Integer matrix-multiplication accumulator.'],['Δx','Activation reconstruction scale, often chosen per token or tensor.'],['Δw','Weight reconstruction scale, commonly chosen per output channel.'],['b','Optional floating bias.'],['Y','Approximate floating-point linear output.']]}
  ];
  const TOPIC_CATALOG = globalThis.__VISUALIZER_CATALOG__ || [];
  const TOPIC_RESOURCES = Object.fromEntries(TOPIC_CATALOG.map(topic => [topic.file.toLowerCase(), {
    title:topic.name,
    brief:topic.resourceSummary,
    papers:topic.papers || [],
    videos:topic.videos || []
  }]));
  const PRIMARY_PARAMETER = Object.fromEntries(TOPIC_CATALOG.map(topic => [topic.file.toLowerCase(), topic.primaryParameter]));
  const PRIMARY_IMPACT = Object.fromEntries(TOPIC_CATALOG.map(topic => [topic.file.toLowerCase(), topic.primaryImpact || []]));
  const TOPIC_SEQUENCE = TOPIC_CATALOG.map(topic => [topic.file.toLowerCase(), topic.navLabel, topic.file]);
function storedPreference(key,fallback){try{const value=localStorage.getItem(key);return value===null?fallback:value==='true'}catch{return fallback}}
  const state = {mode:'guided',step:0,panel:'diagram-area',timer:null,clickHintTimer:null,decorating:false,keyboardNode:false,selectedVariableNode:null,variableInspectorVisible:true,showTensorSizes:storedPreference('minGPT.showTensorSizes',true),showCodeVariables:storedPreference('minGPT.showCodeVariables',false),showFlops:storedPreference('minGPT.showFlops',true)};
  const byId = id => document.getElementById(id);
  const button = (text, attrs={}) => {
    const b=document.createElement('button'); b.type='button'; b.className='release-button'; b.textContent=text;
    Object.entries(attrs).forEach(([k,v])=>b.setAttribute(k,v)); return b;
  };
  function guideFor(group){
    const label=(group.querySelector('label')?.textContent||group.id||'Parameter').trim();
    const key=(label+' '+group.id+' '+(group.querySelector('input')?.id||'')).toLowerCase();
    const match=PARAMETER_GUIDE.find(([pattern])=>pattern.test(key));
    const tip=group.querySelector('.info')?.dataset.tip;
    return {label,description:(match&&match[1])||tip||'Changes the live model configuration and updates the affected tensor shapes.',affects:(match&&match[2])||'Live model configuration'};
  }
  function makeHyperparameterModal(){
    if(byId('release-config-dialog'))return;
    const controls=byId('controls');if(!controls)return;
    const file=decodeURIComponent(location.pathname.split('/').pop()||'').toLowerCase(),primaryInput=controls.querySelector(PRIMARY_PARAMETER[file]||':not(*)'),primary=primaryInput&&(primaryInput.matches('.group,.control-group,.cfg-group,.toggle-wrap')?primaryInput:primaryInput.closest('.group,.control-group,.cfg-group,.toggle-wrap'));
    if(primary){primary.classList.add('release-primary-param');primary.setAttribute('aria-label','Primary technique control')}
    const groups=[...controls.children].filter(child=>child!==primary&&child.matches('.group,.control-group,.cfg-group,.toggle-wrap'));
    if(!groups.length)return;
    controls.querySelectorAll(':scope > .sep').forEach(separator=>separator.remove());
    const open=button('Parameters',{'id':'release-config-open','aria-label':'Change Hyperparams','aria-haspopup':'dialog','aria-controls':'release-config-dialog'});controls.appendChild(open);
    const dialog=document.createElement('dialog');dialog.id='release-config-dialog';dialog.setAttribute('aria-labelledby','release-config-title');
    const shell=document.createElement('div');shell.className='release-config-shell';
    const header=document.createElement('header');header.className='release-config-header';
    const heading=document.createElement('div');heading.innerHTML='<span class="release-config-kicker">Live model configuration</span><h2 id="release-config-title">Change hyperparameters</h2><p>Adjust a value to update the code-linked diagram, tensor shapes, and memory behavior immediately.</p>';
    const close=button('×',{'aria-label':'Close hyperparameter settings'});close.classList.add('release-config-close');header.append(heading,close);
    const list=document.createElement('div');list.className='release-config-list';
    groups.forEach(group=>{
      const guide=guideFor(group),row=document.createElement('section');row.className='release-param-row';
      const control=document.createElement('div');control.className='release-param-control';group.classList.add('release-param-input');control.appendChild(group);
      const explanation=document.createElement('div');explanation.className='release-param-explanation';explanation.innerHTML='<h3>'+escapeHtml(guide.label)+'</h3><p>'+escapeHtml(guide.description)+'</p><div><span>Affects</span>'+escapeHtml(guide.affects)+'</div>';
      row.append(control,explanation);list.appendChild(row);
    });
    const footer=document.createElement('footer');footer.className='release-config-footer';const done=button('Done');done.classList.add('release-config-done');footer.appendChild(done);
    shell.append(header,list,footer);dialog.appendChild(shell);document.body.appendChild(dialog);
    const show=()=>{if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','')};
    const hide=()=>{if(typeof dialog.close==='function')dialog.close();else dialog.removeAttribute('open')};
    open.addEventListener('click',show);close.addEventListener('click',hide);done.addEventListener('click',hide);dialog.addEventListener('click',event=>{if(event.target===dialog)hide()});dialog.addEventListener('close',()=>open.focus());
  }
  function makeLearningVideoModal(){
    if(byId('release-video-dialog'))return;
    const file=decodeURIComponent(location.pathname.split('/').pop()||'').toLowerCase(),resource=TOPIC_RESOURCES[file],controls=byId('controls');
    if(!resource||!controls)return;
    const open=button('Learning Video',{'id':'release-video-open','aria-haspopup':'dialog','aria-controls':'release-video-dialog'});
    open.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="4" width="22" height="16" rx="5"></rect><path d="M10 8.5 16 12l-6 3.5z"></path></svg><span>Learning Video</span>';
    controls.appendChild(open);
    const dialog=document.createElement('dialog');dialog.id='release-video-dialog';dialog.setAttribute('aria-labelledby','release-video-title');
    const shell=document.createElement('div');shell.className='release-video-shell';
    const header=document.createElement('header');header.className='release-video-header';
    const heading=document.createElement('div');heading.innerHTML='<span class="release-config-kicker">Idea · papers · videos</span><h2 id="release-video-title">'+escapeHtml(resource.title)+'</h2>';
    const close=button('×',{'aria-label':'Close topic resources'});close.classList.add('release-video-close');header.append(heading,close);
    const body=document.createElement('div');body.className='release-video-body';
    const summary=document.createElement('section');summary.className='release-resource-summary';
    const brief=document.createElement('div');brief.className='release-resource-brief';
    const briefKicker=document.createElement('span');briefKicker.className='release-resource-kicker';briefKicker.textContent='Technique brief';brief.appendChild(briefKicker);
    [['Problem faced',resource.brief.problem],['Solution proposed',resource.brief.solution],['Advancement / impact',resource.brief.impact]].forEach(([title,copy])=>{
      const section=document.createElement('section');section.className='release-brief-section';
      const sectionTitle=document.createElement('h3');sectionTitle.textContent=title;
      const paragraph=document.createElement('p');paragraph.textContent=copy;
      section.append(sectionTitle,paragraph);brief.appendChild(section);
    });
    if(resource.brief.equations.length){
      const math=document.createElement('section');math.className='release-brief-math';math.setAttribute('aria-label','Core mathematical expressions');
      const mathKicker=document.createElement('span');mathKicker.className='release-resource-kicker';mathKicker.textContent='Core math';math.appendChild(mathKicker);
      resource.brief.equations.forEach(equation=>{
        const row=document.createElement('div');row.className='release-brief-equation';
        const label=document.createElement('span');label.textContent=equation.label;
        const expression=document.createElement('code');expression.textContent=equation.expression;
        row.append(label,expression);math.appendChild(row);
      });
      brief.appendChild(math);
    }
    const papers=document.createElement('div');papers.className='release-resource-papers';papers.innerHTML='<span class="release-resource-kicker">Papers to read</span><h3>Key papers behind this advancement</h3>';
    const paperList=document.createElement('div');paperList.className='release-paper-list';
    resource.papers.forEach((paper,index)=>{
      const article=document.createElement('article');article.className='release-paper-card';
      article.innerHTML='<span class="release-paper-index">'+String(index+1).padStart(2,'0')+'</span><div><a href="'+escapeHtml(paper.u)+'" target="_blank" rel="noopener noreferrer">'+escapeHtml(paper.t)+' <span aria-hidden="true">↗</span></a><small>'+escapeHtml(paper.a)+'</small><p>'+escapeHtml(paper.i)+'</p></div>';
      paperList.appendChild(article);
    });
    papers.appendChild(paperList);summary.append(brief,papers);
    const media=document.createElement('section');media.className='release-video-media';
    const mediaHeading=document.createElement('div');mediaHeading.className='release-video-section-heading';mediaHeading.innerHTML='<span class="release-resource-kicker">Video resources</span><h3>Watch the concept explained</h3>';
    const choices=document.createElement('div');choices.className='release-video-choices';choices.setAttribute('role','tablist');choices.setAttribute('aria-label','Learning videos');
    const frameWrap=document.createElement('div');frameWrap.className='release-video-frame';const frame=document.createElement('iframe');frame.setAttribute('allow','accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share');frame.setAttribute('allowfullscreen','');frame.setAttribute('referrerpolicy','strict-origin-when-cross-origin');
    const localLink=document.createElement('a');localLink.className='release-video-local';localLink.target='_blank';localLink.rel='noopener noreferrer';localLink.hidden=true;let localThumb=null;const localPlay=document.createElement('span');localPlay.className='release-video-local-play';localPlay.setAttribute('aria-hidden','true');localPlay.textContent='▶';const localTitle=document.createElement('strong');const localNote=document.createElement('small');localNote.textContent='This visualizer is running locally, so playback opens on YouTube.';localLink.append(localPlay,localTitle,localNote);frameWrap.append(frame,localLink);
    const fallback=document.createElement('a');fallback.className='release-video-fallback';fallback.target='_blank';fallback.rel='noopener noreferrer';fallback.textContent='Open on YouTube ↗';
    const empty=document.createElement('p');empty.className='release-video-empty';empty.textContent='A dedicated learning video for this lesson is coming soon.';empty.hidden=Boolean(resource.videos.length);
    frameWrap.hidden=!resource.videos.length;fallback.hidden=!resource.videos.length;if(!resource.videos.length){fallback.style.display='none';frameWrap.style.display='none';}media.append(mediaHeading,choices,frameWrap,fallback,empty);
    body.append(summary,media);shell.append(header,body);dialog.appendChild(shell);document.body.appendChild(dialog);
    let selected=0;
    const select=index=>{
      const video=resource.videos[index];if(!video)return;
      selected=index;const watchUrl='https://www.youtube.com/watch?v='+video.id,localMode=location.protocol==='file:';
      choices.querySelectorAll('button').forEach((choice,i)=>{choice.setAttribute('aria-selected',String(i===index));choice.classList.toggle('active',i===index)});
      frame.title=video.label;fallback.href=watchUrl;fallback.hidden=localMode;frame.hidden=localMode;localLink.hidden=!localMode;localLink.href=watchUrl;
      if(localMode&&!localThumb){localThumb=document.createElement('img');localThumb.alt='';localThumb.addEventListener('error',()=>{localThumb.src='../../assets/images/social/kushal-gupta-og.png?v=d57706efc5e2'},{once:true});localLink.prepend(localThumb)}
      if(localThumb)localThumb.src='https://i.ytimg.com/vi/'+video.id+'/hqdefault.jpg';
      localTitle.textContent='Watch '+video.label+' on YouTube';
      if(dialog.open)frame.src=localMode?'about:blank':'https://www.youtube-nocookie.com/embed/'+video.id+'?rel=0&origin='+encodeURIComponent(location.origin);
    };
    resource.videos.forEach((video,index)=>{const choice=button(video.label,{'role':'tab','aria-selected':String(index===0)});choice.classList.add('release-video-choice');if(index===0)choice.classList.add('active');choice.addEventListener('click',()=>select(index));choices.appendChild(choice)});if(resource.videos.length<=1)choices.hidden=true;
    let returnFocus=open;
    const show=trigger=>{returnFocus=trigger||open;if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','');if(resource.videos.length)select(selected)};
    const hide=()=>{frame.src='about:blank';if(typeof dialog.close==='function')dialog.close();else dialog.removeAttribute('open')};
    open.addEventListener('click',()=>show(open));close.addEventListener('click',hide);dialog.addEventListener('release:open',event=>show(event.detail));dialog.addEventListener('click',event=>{if(event.target===dialog)hide()});dialog.addEventListener('close',()=>{frame.src='about:blank';returnFocus?.focus()});
  }
  function openTopicResourcesOnVisit(){
    const dialog=byId('release-video-dialog'),trigger=byId('release-topic-resource-open');
    if(!dialog||dialog.open)return;
    dialog.dispatchEvent(new CustomEvent('release:open',{detail:trigger||byId('release-video-open')}));
  }
  function organizeTopNav(){
    const controls=byId('controls');if(!controls||controls.classList.contains('release-top-nav'))return;
    const back=controls.querySelector(':scope > .nav-back'),path=controls.querySelector(':scope > .path-stub'),title=controls.querySelector(':scope > .title-area'),primary=controls.querySelector(':scope > .release-primary-param'),video=byId('release-video-open'),config=byId('release-config-open');
    if(!back||!path||!title)return;
    const left=document.createElement('div'),center=document.createElement('div'),actions=document.createElement('div');left.className='release-nav-left';center.className='release-nav-center';actions.className='release-nav-actions';
    back.innerHTML='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M16 10H4m5-5-5 5 5 5"/></svg>';if(!back.getAttribute('aria-label'))back.setAttribute('aria-label','Back to all visualizations');
    const topic=(path.querySelector('b')?.textContent||title.querySelector('h1')?.textContent||'').trim(),heading=title.querySelector('h1');
    if(topic&&heading){
      const titleOpen=document.createElement('button');titleOpen.type='button';titleOpen.id='release-topic-resource-open';titleOpen.className='release-title-open';titleOpen.textContent=topic;titleOpen.setAttribute('aria-label','Open idea, papers, and video resources for '+topic);titleOpen.setAttribute('aria-haspopup','dialog');titleOpen.setAttribute('aria-controls','release-video-dialog');
      titleOpen.addEventListener('click',()=>byId('release-video-dialog')?.dispatchEvent(new CustomEvent('release:open',{detail:titleOpen})));
      heading.replaceChildren(titleOpen);
    }
    const file=decodeURIComponent(location.pathname.split('/').pop()||'').toLowerCase(),topicIndex=TOPIC_SEQUENCE.findIndex(item=>item[0]===file),topicCue=(item,direction)=>{if(!item){const spacer=document.createElement('span');spacer.className='release-topic-cue-placeholder';spacer.setAttribute('aria-hidden','true');return spacer}const link=document.createElement('a');link.className='release-topic-cue';link.href=item[2];link.setAttribute('aria-label',(direction==='previous'?'Previous':'Next')+' topic: '+item[1]);link.title=link.getAttribute('aria-label');link.innerHTML='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="'+(direction==='previous'?'m10 3-5 5 5 5':'m6 3 5 5-5 5')+'"/></svg>';return link};
    const previous=topicIndex>0?TOPIC_SEQUENCE[topicIndex-1]:null,next=topicIndex>=0&&topicIndex<TOPIC_SEQUENCE.length-1?TOPIC_SEQUENCE[topicIndex+1]:null;
    left.append(back,path);center.append(topicCue(previous,'previous'),title,topicCue(next,'next'));if(primary)actions.appendChild(primary);if(config)actions.appendChild(config);if(video)actions.appendChild(video);
    [...controls.children].forEach(child=>child.remove());controls.append(left,center,actions);controls.classList.add('release-top-nav');
  }
  function makeBar(){
    if(byId('release-learning-bar'))return;
    const controls=byId('controls'),panels=byId('panels'); if(!controls||!panels)return;
    const bar=document.createElement('div'); bar.id='release-learning-bar'; bar.setAttribute('aria-label','Learning controls');
    const modes=document.createElement('div'); modes.className='release-segment'; modes.setAttribute('role','group'); modes.setAttribute('aria-label','Learning mode');
    const guided=button('Guided',{'data-mode':'guided','aria-pressed':'true'}), explore=button('Explore',{'data-mode':'explore','aria-pressed':'false'}); modes.append(guided,explore);
    const nav=document.createElement('div'); nav.className='release-steps'; nav.setAttribute('role','group'); nav.setAttribute('aria-label','Walkthrough steps');
    const prev=button('←',{'aria-label':'Previous step'}); prev.classList.add('release-icon'); prev.id='release-prev';
    const play=button('▶',{'aria-label':'Play walkthrough','aria-pressed':'false'}); play.classList.add('release-icon'); play.id='release-play';
    const progress=document.createElement('div'); progress.id='release-progress'; progress.setAttribute('aria-live','polite');
    const next=button('→',{'aria-label':'Next step'}); next.classList.add('release-icon'); next.id='release-next'; nav.append(prev,play,next,progress);
    const copy=document.createElement('div'); copy.id='release-step-copy'; copy.innerHTML='<div id="release-step-title"></div><div id="release-step-summary"></div>';
    const tabs=document.createElement('div'); tabs.className='release-mobile-tabs'; tabs.setAttribute('role','tablist'); tabs.setAttribute('aria-label','Visualizer panels');
    [['Flow','diagram-area'],['Code','code-panel'],['Variables','var-inspector'],['Explanation','detail-card']].forEach(([label,id])=>{const b=button(label,{'role':'tab','data-panel':id,'aria-controls':id,'aria-selected':id===state.panel?'true':'false'});tabs.appendChild(b)});
    bar.append(modes,nav,copy,tabs); controls.after(bar);
    guided.onclick=()=>setMode('guided'); explore.onclick=()=>setMode('explore'); prev.onclick=()=>go(state.step-1); next.onclick=()=>go(state.step+1); play.onclick=togglePlay;
    tabs.addEventListener('click',e=>{const b=e.target.closest('[data-panel]');if(b)setPanel(b.dataset.panel)});
  }
  function makeDiagramFlags(){
    const bar=byId('release-learning-bar');if(!bar||byId('release-diagram-flags'))return;
    const panel=document.createElement('div');panel.id='release-diagram-flags';panel.setAttribute('role','group');panel.setAttribute('aria-label','Diagram labels');
    const makeFlag=(id,label,checked,change)=>{const wrap=document.createElement('label');wrap.className='release-flag-control';const input=document.createElement('input');input.type='checkbox';input.id=id;input.checked=checked;const text=document.createElement('span');text.textContent=label;wrap.append(input,text);input.addEventListener('change',()=>change(input.checked));return wrap};
    panel.append(makeFlag('release-tensor-toggle','Tensor sizes',state.showTensorSizes,setTensorSizes),makeFlag('release-variable-toggle','Code variables',state.showCodeVariables,setCodeVariables),makeFlag('release-flops-toggle','FLOPs',state.showFlops,setFlops));
    bar.appendChild(panel);
  }
  function nodeText(g){return (g.textContent||'').replace(/◆\s*PLUG-IN/gi,'').replace(/\s+/g,' ').trim()}
  function nodes(){return [...document.querySelectorAll('.node-group[data-id]')]}
  function walkthroughNodes(){
    const diagram=nodes(),byNodeId=new Map(diagram.map(node=>[node.dataset.id,node])),ordered=[],seen=new Set();records().forEach(record=>{const node=byNodeId.get(record.id);if(node&&!seen.has(record.id)){ordered.push(node);seen.add(record.id)}});diagram.forEach(node=>{if(!seen.has(node.dataset.id)){ordered.push(node);seen.add(node.dataset.id)}});return ordered;
  }
  function findNode(step){return walkthroughNodes()[step]||null}
  function go(index,{focus=false}={}){
    const sequence=walkthroughNodes();if(!sequence.length)return;state.step=Math.max(0,Math.min(sequence.length-1,index));
    const g=sequence[state.step],record=records().find(item=>item.id===g.dataset.id),base=STEP_COPY[Math.min(state.step,STEP_COPY.length-1)];
    const title=(record&&record.name)||nodeText(g),description=(record&&(record.tip||record.desc))||base[1];
    const titleEl=byId('release-step-title'),summary=byId('release-step-summary'),progress=byId('release-progress');
    if(titleEl)titleEl.textContent=title;
    if(summary)summary.textContent=description;
    if(progress)progress.textContent='Step '+(state.step+1)+' of '+sequence.length;
    if(byId('release-prev'))byId('release-prev').disabled=state.step===0;
    if(byId('release-next'))byId('release-next').disabled=state.step===sequence.length-1;
    if(g){g.dispatchEvent(new MouseEvent('click',{bubbles:true}));setTimeout(()=>g.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}),0);if(focus)g.focus({preventScroll:true})}
  }
  function setMode(mode){
    state.mode=mode; document.documentElement.dataset.learningMode=mode;
    document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
    document.querySelectorAll('.release-steps button').forEach(b=>b.disabled=mode!=='guided');
    if(mode==='guided')go(state.step); else {stopPlay();const title=byId('release-step-title'),summary=byId('release-step-summary'),progress=byId('release-progress');if(title)title.textContent='Explore freely';if(summary)summary.textContent='Click any diagram node or mapped code line to inspect it.';if(progress)progress.textContent='Explore mode'}
  }
  function setPanel(id){
    if(id==='var-inspector'&&!state.variableInspectorVisible)return;
    state.panel=id;
    ['diagram-area','code-panel','var-inspector','detail-card'].forEach(pid=>{const p=byId(pid);if(p)p.classList.toggle('release-mobile-active',pid===id)});
    document.querySelectorAll('[data-panel]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.panel===id)));
  }
  function setVariableInspectorVisible(show){
    state.variableInspectorVisible=Boolean(show);
    const panels=byId('panels'),inspector=byId('var-inspector'),tabs=document.querySelector('.release-mobile-tabs'),tab=document.querySelector('[data-panel="var-inspector"]');
    if(panels)panels.classList.toggle('release-variable-hidden',!state.variableInspectorVisible);
    if(inspector)inspector.setAttribute('aria-hidden',String(!state.variableInspectorVisible));
    if(tab){tab.hidden=!state.variableInspectorVisible;tab.disabled=!state.variableInspectorVisible}
    if(tabs)tabs.classList.toggle('release-no-variables',!state.variableInspectorVisible);
    if(!state.variableInspectorVisible&&state.panel==='var-inspector')setPanel('code-panel');
  }
  function setTensorSizes(show){
    state.showTensorSizes=Boolean(show); document.documentElement.dataset.showTensorSizes=String(state.showTensorSizes);
    const input=byId('release-tensor-toggle');if(input)input.checked=state.showTensorSizes;
    try{localStorage.setItem('minGPT.showTensorSizes',String(state.showTensorSizes))}catch{}
  }
  function setCodeVariables(show){
    state.showCodeVariables=Boolean(show);document.documentElement.dataset.showCodeVariables=String(state.showCodeVariables);
    const input=byId('release-variable-toggle');if(input)input.checked=state.showCodeVariables;
    try{localStorage.setItem('minGPT.showCodeVariables',String(state.showCodeVariables))}catch{}
  }
  function setFlops(show){
    state.showFlops=Boolean(show);document.documentElement.dataset.showFlops=String(state.showFlops);
    const input=byId('release-flops-toggle');if(input)input.checked=state.showFlops;
    try{localStorage.setItem('minGPT.showFlops',String(state.showFlops))}catch{}
  }
  function stopPlay(){if(state.timer)clearInterval(state.timer);state.timer=null;const p=byId('release-play');if(p){p.textContent='▶';p.setAttribute('aria-pressed','false');p.setAttribute('aria-label','Play walkthrough')}}
  function togglePlay(){
    if(state.timer){stopPlay();return} const p=byId('release-play'); p.textContent='Ⅱ';p.setAttribute('aria-pressed','true');p.setAttribute('aria-label','Pause walkthrough');
    state.timer=setInterval(()=>{const total=walkthroughNodes().length;if(!total||state.step>=total-1){stopPlay();return}go(state.step+1)},2200);
  }
  function decorateLabels(){
    document.querySelectorAll('#controls label,#release-config-dialog label').forEach((label,i)=>{const group=label.closest('.group,.control-group,.cfg-group')||label.parentElement;const input=group&&group.querySelector('input,select,textarea');if(input){if(!input.id)input.id='release-control-'+i;label.htmlFor=input.id}});
    document.querySelectorAll('.info').forEach(info=>{info.tabIndex=0;info.setAttribute('role','button');info.setAttribute('aria-label',info.dataset.tip||'More information')});
  }
  function decorateNodes(){
    nodes().forEach(g=>{
      [...g.querySelectorAll('text')].forEach(text=>{if((text.textContent||'').trim().startsWith('→'))text.classList.add('release-tensor-size')});
      decorateCodeVariable(g);
      decorateFlops(g);
      if(g.dataset.releaseA11y)return;g.dataset.releaseA11y='1';g.tabIndex=0;g.setAttribute('role','button');g.setAttribute('aria-label',nodeText(g)+'; open its output variable');
      g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();state.keyboardNode=true;g.dispatchEvent(new MouseEvent('click',{bubbles:true}));queueMicrotask(()=>{state.keyboardNode=false})}})
    });
    document.querySelectorAll('.edge-label').forEach(label=>label.classList.add('release-tensor-size'));
  }
  function records(){try{return typeof allNodes!=='undefined'&&Array.isArray(allNodes)?allNodes:[]}catch{return []}}
  function sourceLines(){try{return typeof SRC==='string'?SRC.split('\n'):[]}catch{return []}}
  function sourceFor(node){
    const lines=sourceLines(),line=(node.lines&&node.lines[0])||0;
    if(line&&lines[line-1])return {line,text:lines[line-1].trim()};
    return {line,text:(node.find&&node.find[0])||''};
  }
  function inferredVariable(node,source){
    try{const mapped=typeof lineVarMap!=='undefined'&&lineVarMap[source.line];if(mapped&&mapped.length)return [...new Set(mapped.map(item=>item.name).filter(Boolean))].join(', ')}catch{}
    if(VARIABLE_ALIASES[node.id])return VARIABLE_ALIASES[node.id];
    const code=(source.text||'').replace(/^\s+/,'');
    const match=code.match(/^([A-Za-z_][\w.\[\]]*(?:\s*,\s*[A-Za-z_][\w.\[\]]*)*)\s*(?:\+=|=)/);
    if(match)return match[1].split(',').map(v=>v.trim().replace(/^self\./,'').replace(/\[[^\]]*\]/g,'')).join(', ');
    return node.id.replace(/-/g,'_');
  }
  function decorateCodeVariable(g){
    if(g.querySelector('.release-code-variable'))return;
    const node=records().find(item=>item.id===g.dataset.id);if(!node)return;
    const value=inferredVariable(node,sourceFor(node));if(!value)return;
    const shape=g.querySelector('.node-rect')||g.querySelector('rect')||g.querySelector('circle');if(!shape)return;
    const text=document.createElementNS('http://www.w3.org/2000/svg','text');text.classList.add('release-code-variable');text.setAttribute('font-family','monospace');text.setAttribute('font-size','8.5');text.setAttribute('font-weight','700');text.setAttribute('fill','var(--accent)');text.setAttribute('pointer-events','none');
    if(shape.tagName.toLowerCase()==='circle'){
      text.setAttribute('x',String(Number(shape.getAttribute('cx')||0)+Number(shape.getAttribute('r')||0)+9));text.setAttribute('y',String(Number(shape.getAttribute('cy')||0)+23));
    }else{
      text.setAttribute('x',String(Number(shape.getAttribute('x')||0)+Number(shape.getAttribute('width')||0)-10));text.setAttribute('y',String(Number(shape.getAttribute('y')||0)+(g.classList.contains('plug')?Number(shape.getAttribute('height')||64)-7:14)));text.setAttribute('text-anchor','end');
    }
    const compact=value.length>28?value.slice(0,27)+'…':value;text.textContent='var · '+compact;g.appendChild(text);
  }
  function numericShapes(value){
    return (String(value||'').match(/\([^()]+\)/g)||[]).map(group=>group.slice(1,-1).split(',').map(part=>Number(part.replace(/[^0-9.+-]/g,''))).filter(Number.isFinite)).filter(shape=>shape.length);
  }
  function controlNumber(pattern,fallback){
    const input=[...document.querySelectorAll('input[type="number"],input[type="range"]')].find(item=>{const group=item.closest('.group,.control-group,.cfg-group,.release-param-input')||item.parentElement;return pattern.test(((group&&group.querySelector('label')?.textContent)||'')+' '+item.id)});
    const value=input&&Number(input.value);return Number.isFinite(value)&&value>0?value:fallback;
  }
  function modelNumber(key,fallback){try{const value=typeof S!=='undefined'&&Number(S[key]);return Number.isFinite(value)&&value>0?value:fallback}catch{return fallback}}
  function flopContext(){
    const list=records(),find=(...ids)=>list.find(item=>ids.includes(item.id));
    const residual=numericShapes((find('tok','tok_emb','ln1','ln2','lnf','ln_f')||{}).out)[0]||[];
    const score=numericShapes((find('attn_scores','scores')||{}).out).find(shape=>shape.length>=4)||[];
    const logits=numericShapes((find('head','lm_head')||{}).out).find(shape=>shape.length>=3)||[];
    const B=residual[0]||controlNumber(/batch/i,modelNumber('batch_size',1));
    const T=residual[1]||controlNumber(/seq|sequence/i,modelNumber('seq_len',8));
    const E=residual[2]||controlNumber(/n.?embd|embedding|hidden/i,modelNumber('n_embd',128));
    const H=score[1]||controlNumber(/n.?head(?!.*kv)|query.?heads?/i,modelNumber('n_head',4));
    const fullK=score[3]||T,V=logits[2]||controlNumber(/vocab/i,50257),d=Math.max(1,Math.floor(E/H)),file=decodeURIComponent(location.pathname.split('/').pop()||'').toLowerCase(),windowSize=controlNumber(/window/i,fullK),isWindowed=file==='swa.html',K=isWindowed?Math.min(fullK,windowSize):fullK;
    const KV=controlNumber(/n.?kv.?head|kv.?heads?/i,modelNumber('n_kv_head',H));
    const sharedInput=[...document.querySelectorAll('input')].find(item=>/shared/.test(item.id+' '+(item.closest('.group,.control-group,.cfg-group')?.textContent||''))),shared=sharedInput?Math.max(0,Number(sharedInput.value)||0):1;
    return {B,T,E,H,K,fullK,V,d,KV,windowSize,isWindowed,dc:controlNumber(/latent|d.?c/i,Math.max(1,Math.floor(E/4))),experts:controlNumber(/n.?expert|experts/i,8),topk:controlNumber(/top.?k/i,2),shared,chunk:controlNumber(/chunk.?size/i,8),depth:controlNumber(/stored.?blocks|depth.?states/i,4),bq:controlNumber(/block.?q|\bbq\b/i,Math.min(8,T)),bk:controlNumber(/block.?k|\bbk\b/i,Math.min(8,K))};
  }
  function flopEstimate(node){
    const c=flopContext(),{B,T,E,H,K,V,d,KV,dc,experts,topk,shared,chunk,depth,bq,bk,isWindowed}=c,N=B*T*E,A=B*H*T*K,id=node.id,attentionScope=isWindowed?'Optimized sliding-window kernel at the current W':'Current forward pass';
    const result=(value,formula,note,scope='Current forward pass')=>({value:Math.max(0,Math.round(value)),formula,note,scope});
    const zero=(note='This stage reorganizes, indexes, or moves data without floating-point arithmetic.')=>result(0,'0 floating-point operations',note);
    if(['input','pos_input','tok','tok_emb','pos','pos_emb','reshape','qkv_split','kv_cache','repeat_kv','request_batch','prefix_pages','block_table','page_alloc','physical_pages','page_gather','target_verify','bonus','commit','cache','mask','causal_mask','window','gen'].includes(id))return zero(id.startsWith('page')||['request_batch','prefix_pages','block_table','physical_pages'].includes(id)?'This stage manages page metadata or moves cached tensors. It changes memory traffic and utilization, not floating-point arithmetic.':id==='target_verify'?'The target-model arithmetic is itemized by the full minGPT nodes that follow this orchestration step.':undefined);
    if(id==='sinenc')return zero('The sine and cosine table is precomputed once, so using it during a forward pass is a lookup.');
    if(['embadd','emb_add','posadd','resid1','resid2'].includes(id))return result(N,`${B} × ${T} × ${E}`, 'One element-wise addition for every residual-stream value.');
    if(['drop','emb_drop','mlp_drop','attn_drop'].includes(id)){const shape=numericShapes(node.out)[0],elements=shape&&shape.length?shape.reduce((a,b)=>a*b,1):N;return result(2*elements,`2 × ${elements.toLocaleString()}`,'Training estimate: one mask multiply and one rescale per activation. Inference dropout costs 0 FLOPs.','Training path at current settings')}
    if(['ln1','ln2','lnf','ln_f'].includes(id))return result(7*N,`7 × B × T × E = 7 × ${B} × ${T} × ${E}`,'Approximate LayerNorm cost for mean, variance, normalization, learned scale, and bias.');
    if(['rms1','rms2','rmsf'].includes(id))return result(5*N,`5 × B × T × E = 5 × ${B} × ${T} × ${E}`,'Approximate RMSNorm cost for squaring, averaging, reciprocal square root, scaling, and multiplication.');
    if(['qkv','qkv_proj'].includes(id))return result(6*B*T*E*E,`6 × B × T × E² = 6 × ${B} × ${T} × ${E}²`,'Three E by E linear projections; each multiply-add counts as 2 FLOPs.');
    if(['qproj','q_proj'].includes(id))return result(2*B*T*E*E,`2 × B × T × E² = 2 × ${B} × ${T} × ${E}²`,'One model-width query projection.');
    if(id==='kv_proj')return result(4*B*T*E*KV*d,`4 × B × T × E × Hkv × dₕ = 4 × ${B} × ${T} × ${E} × ${KV} × ${d}`,'Separate key and value projections using the reduced KV-head width.');
    if(id==='rope')return result(6*B*T*E,`6 × B × T × E = 6 × ${B} × ${T} × ${E}`,'Two-dimensional rotations for every adjacent feature pair in both Q and K.');
    if(id==='tile')return result(2*B*H*bq*bk*d,`2 × B × H × Bq × Bk × dₕ = 2 × ${B} × ${H} × ${bq} × ${bk} × ${d}`,'Query-key dot products for one FlashAttention tile.','One score tile')
    if(['scores','attn_scores'].includes(id)){const combined=/self-attention/i.test(node.name||'');return combined?result(4*B*H*T*K*d+5*A,`4 × B × H × T × K × dₕ + 5 × B × H × T × K`,'Combined score matmul, softmax, and attention-value matmul for the collapsed attention block.',attentionScope):result(2*B*H*T*K*d,`2 × B × H × T × K × dₕ = 2 × ${B} × ${H} × ${T} × ${K} × ${d}`,'All scaled query-key dot products.',attentionScope);}
    if(['softmax','attn_softmax'].includes(id))return result(5*A,`5 × B × H × T × K = 5 × ${B} × ${H} × ${T} × ${K}`,'Approximate row-wise max, subtraction, exponentiation, sum, and division.',attentionScope);
    if(id==='online')return result(5*B*H*bq*bk,`5 × B × H × Bq × Bk = 5 × ${B} × ${H} × ${bq} × ${bk}`,'Approximate online-softmax maximum, exponentials, rescaling, and denominator update.','One score tile')
    if(['av','attn_v'].includes(id))return result(2*B*H*T*K*d,`2 × B × H × T × K × dₕ = 2 × ${B} × ${H} × ${T} × ${K} × ${d}`,'The attention-weight by value matrix multiplication.',attentionScope);
    if(id==='accum')return result(2*B*H*bq*bk*d+5*B*H*bq*d,`2BHBqBkdₕ + 5BHBqdₕ`,'Tile value matmul plus rescaling and normalization of the running output.','One value tile')
    if(['merge','head_merge'].includes(id))return result(2*B*T*E*E,`2 × B × T × E² = 2 × ${B} × ${T} × ${E}²`,'Concatenation is free in this convention; the output projection supplies the FLOPs.');
    if(id==='down')return result(2*B*T*E*dc,`2 × B × T × E × dᶜ = 2 × ${B} × ${T} × ${E} × ${dc}`,'The MLA down-projection from model width to latent width.');
    if(id==='up')return result(4*B*K*dc*E,`4 × B × K × dᶜ × E = 4 × ${B} × ${K} × ${dc} × ${E}`,'Two latent up-projections reconstruct keys and values.');
    if(['feature','decay','kda_decay','decay_apply','normalizer','beta'].includes(id))return result(4*N,`4 × B × T × E`,'Approximate element-wise feature mapping, gating, or normalization work.');
    if(['kv_state','rank_one','state_write'].includes(id))return result(2*B*T*H*d*d,`2 × B × T × H × dₕ²`,'Rank-one recurrent-state update; the state footprint is independent of decoded sequence length.');
    if(['state_read','old_read','new_read','query_read'].includes(id))return result(2*B*T*H*d*d,`2 × B × T × H × dₕ²`,'Query or key read from the fixed-size recurrent matrix state.');
    if(['delta_error','correction'].includes(id))return result(2*N,`2 × B × T × E`,'Subtract the retrieved association and scale the correction by the learned update strength.');
    if(['chunk_prefill','chunk_decay'].includes(id))return result(2*B*T*H*d*d,`2 × B × T × H × dₕ², scheduled in C=${chunk}`,'The reference arithmetic matches recurrent updates; chunking changes parallel scheduling and temporary memory.');
    if(['qdown','qup','q_lora'].includes(id))return result(4*B*T*E*dc,`4 × B × T × E × d`, 'Low-rank query down and up projections.');
    if(id==='mlagate')return result(6*N,`6 × B × T × E`,'Gate projection is shown separately from its element-wise sigmoid and multiply approximation.');
    if(['moedown','moeup','latent_down','latent_up'].includes(id))return result(2*B*T*E*dc,`2 × B × T × E × d`, 'One latent-space projection.');
    if(['sharedexperts','shared_experts'].includes(id))return result(B*T*shared*(16*dc*dc+32*dc),`B × T × shared × (16d² + 32d)`,'Always-on shared expert cost in the current expert width.');
    if(['depth_scores','depth_softmax','depth_mix','attnres'].includes(id))return result(4*B*T*depth*E+5*B*T*depth,`4 × B × T × D × E + 5 × B × T × D`,'Depth score, softmax, and weighted-state mixing across stored blocks.');
    if(['situgate','situup','situact','situdown','situ'].includes(id))return result(6*B*T*E*Math.max(1,Math.floor(8*E/3)),`≈ 6 × B × T × E × D`,'Split gate/up/down projection estimate plus element-wise beta gating; fused kernels can reduce traffic, not arithmetic.');
    if(['mlpup','mlp_up'].includes(id))return result(8*B*T*E*E,`2 × B × T × E × 4E = 8 × ${B} × ${T} × ${E}²`,'The first MLP matrix expands model width to 4E.');
    if(id==='gelu')return result(32*B*T*E,`8 × B × T × 4E = 32 × ${B} × ${T} × ${E}`,'Eight approximate scalar operations per expanded feature, counting tanh as one operation.');
    if(['mlpdown','mlpdn','mlp_down'].includes(id))return result(8*B*T*E*E,`2 × B × T × 4E × E = 8 × ${B} × ${T} × ${E}²`,'The second MLP matrix projects 4E features back to E.');
    if(['swigate','swiup','swiact','swidown'].includes(id)){
      const outShape=numericShapes(node.out)[0]||[],inShape=numericShapes(node.in)[0]||[],expanded=(id==='swidown'?inShape.at(-1):outShape.at(-1))||Math.max(1,Math.floor(8*E/3));
      if(id==='swigate')return result(2*B*T*E*expanded+4*B*T*expanded,`2 × B × T × E × D + 4 × B × T × D`,'Gate projection plus an approximate four scalar operations for SiLU at each hidden feature.');
      if(id==='swiup')return result(2*B*T*E*expanded,`2 × B × T × E × D`,'The parallel SwiGLU value projection from model width E to hidden width D.');
      if(id==='swiact')return result(B*T*expanded,`B × T × D`,'One element-wise multiplication between the gate and value branches.');
      return result(2*B*T*expanded*E,`2 × B × T × D × E`,'The SwiGLU down projection from hidden width D back to model width E.');
    }
    if(id==='router')return result(2*B*T*E*experts+5*B*T*experts,`2BTEN + 5BTN, with N = ${experts}`,'Router projection plus a softmax across all experts.');
    if(id==='topk')return result(2*B*T*topk,`2 × B × T × k = 2 × ${B} × ${T} × ${topk}`,'Renormalization of selected routing weights. Top-k comparisons are not floating-point operations.');
    if(id==='experts')return result(B*T*topk*(16*E*E+32*E),`B × T × k × (16E² + 32E)`,'Two expert linear layers plus GELU for each selected expert.');
    if(id==='weighted')return result(2*B*T*topk*E,`2 × B × T × k × E = 2 × ${B} × ${T} × ${topk} × ${E}`,'Multiply each selected expert output by its router weight, then add it.');
    if(['head','lm_head'].includes(id))return result(2*B*T*E*V,`2 × B × T × E × V = 2 × ${B} × ${T} × ${E} × ${V}`,'The vocabulary projection computes one logit for every token candidate.');
    if(['argmax','final_out'].includes(id))return result(5*B*V,`5 × B × V = 5 × ${B} × ${V}`,'Softmax is counted approximately; argmax comparisons are excluded.','Next-token selection')
    if(['draft_propose','draft_sample','target_probs','acceptance','rejection'].includes(id)){
      const gamma=controlNumber(/draft.?tokens|draft.?steps|proposal/i,4),layers=controlNumber(/n.?layer|layers?/i,modelNumber('n_layer',4)),draftWidth=Math.max(1,Math.floor(E/2));
      if(id==='draft_propose')return result(gamma*(layers*(24*draftWidth*draftWidth+4*T*draftWidth)+2*draftWidth*V),`γ × [L(24D² + 4TD) + 2DV], D = E/2`,'Approximate sequential draft-model work assuming a draft width half the displayed target width. Actual cost depends on the chosen draft model.','One speculative round');
      if(id==='draft_sample')return result(5*gamma*V,`5 × γ × V`,'Approximate draft vocabulary softmax cost for γ proposal steps; categorical sampling comparisons are excluded.','One speculative round');
      if(id==='target_probs')return result(5*(gamma+1)*V,`5 × (γ + 1) × V`,'Vocabulary softmax for γ proposal positions and the bonus position.','One target verification');
      if(id==='acceptance')return result(5*gamma,`5 × γ`,'Per proposal: gather two probabilities, divide, cap, and compare with a random draw.','Up to the first rejection');
      return result(3*V,`3 × V`,'Conditional rejection path: subtract p−q, clamp at zero, sum, and normalize.','Only when a proposal is rejected');
    }
    if(['outliers','smooth_scale','act_quant','weight_quant','quant_error','qkv_quant','dequant','merge_quant','qmlpup','qmlpdown','qhead'].includes(id)){
      const mode=Number(document.getElementById('p-weightmode')?.value??0),quantized=mode>0;
      if(id==='outliers')return zero('Absolute-value maxima and comparisons are calibration operations, not floating-point arithmetic in this counting convention.');
      if(id==='smooth_scale')return quantized?result(5*E,'5 × E','Approximate per-channel powers, division, and scale preparation.','One-time calibration'):zero('The FP16 path bypasses SmoothQuant scaling.');
      if(id==='act_quant')return quantized?result(2*N,'2 × B × T × E','Floating division by the activation scale plus scale preparation; rounding and clipping are excluded.','Current quantized linear call'):zero('The FP16 path keeps floating activations.');
      if(['weight_quant','quant_error'].includes(id))return zero(id==='weight_quant'?'Weight quantization and packing happen before inference; memory savings are shown in the node details.':'This node explains representation error and does not add an inference operation.');
      if(id==='qkv_quant')return quantized?zero(`The kernel performs ${3*B*T*E*E} integer multiply-accumulates; integer operations are excluded from FLOPs.`):result(6*B*T*E*E,`6 × B × T × E²`,'FP16 Q/K/V projection with three model-width matrices.');
      if(id==='dequant')return quantized?result(2*B*T*3*E,'2 × B × T × 3E','Apply activation and per-channel weight scales to the Q/K/V integer accumulator.'):zero('The FP16 projection already returns floating output.');
      if(id==='merge_quant')return quantized?result(2*B*T*E,'2 × B × T × E',`Dequantization cost after ${B*T*E*E} integer multiply-accumulates.`):result(2*B*T*E*E,'2 × B × T × E²','FP16 attention output projection.');
      if(id==='qmlpup')return quantized?result(8*B*T*E,'2 × B × T × 4E',`Dequantization cost after ${4*B*T*E*E} integer multiply-accumulates.`):result(8*B*T*E*E,'2 × B × T × E × 4E','FP16 MLP expansion projection.');
      if(id==='qmlpdown')return quantized?result(2*B*T*E,'2 × B × T × E',`Dequantization cost after ${4*B*T*E*E} integer multiply-accumulates.`):result(8*B*T*E*E,'2 × B × T × 4E × E','FP16 MLP compression projection.');
      return quantized?result(2*B*T*V,'2 × B × T × V',`Dequantization cost after ${B*T*E*V} integer multiply-accumulates.`):result(2*B*T*E*V,'2 × B × T × E × V','FP16 vocabulary projection.');
    }
    return result(N,`B × T × E = ${B} × ${T} × ${E}`,'One estimated floating-point operation per output feature.');
  }
  function formatFlops(value){
    if(!value)return '0';const units=[['T',1e12],['G',1e9],['M',1e6],['K',1e3]],unit=units.find(([,scale])=>value>=scale);if(!unit)return value.toLocaleString();const scaled=value/unit[1];return scaled.toFixed(scaled>=100?0:scaled>=10?1:2).replace(/\.0+$/,'')+unit[0];
  }
  function decorateFlops(g){
    const node=records().find(item=>item.id===g.dataset.id);if(!node)return;const estimate=flopEstimate(node);let label=g.querySelector('.release-flop-label');
    if(!label){let box;try{box=g.getBBox()}catch{}if(!box)return;label=document.createElementNS('http://www.w3.org/2000/svg','text');label.classList.add('release-flop-label');label.setAttribute('x',String(box.x+box.width+9));label.setAttribute('y',String(box.y+box.height/2+3));label.setAttribute('font-family','monospace');label.setAttribute('font-size','8.5');label.setAttribute('font-weight','700');label.setAttribute('fill','var(--orange, var(--accent))');label.setAttribute('pointer-events','none');g.appendChild(label)}
    label.textContent='FLOPs · '+formatFlops(estimate.value);
  }
  function focusPrimaryImpact(){
    const file=decodeURIComponent(location.pathname.split('/').pop()||'').toLowerCase(),candidates=PRIMARY_IMPACT[file]||[],target=candidates.map(id=>document.querySelector('.node-group[data-id="'+id+'"]')).find(Boolean);nodes().forEach(decorateFlops);if(!target)return;
    target.dispatchEvent(new MouseEvent('click',{bubbles:true}));target.classList.remove('release-primary-impact');void target.getBBox();target.classList.add('release-primary-impact');setTimeout(()=>target.classList.remove('release-primary-impact'),1600);target.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});requestAnimationFrame(()=>{decorateFlops(target);ensureActiveMathExpression()});
  }
  function setupPrimaryImpactFocus(){
    const primary=document.querySelector('#controls .release-primary-param');if(!primary||primary.dataset.releaseImpact)return;primary.dataset.releaseImpact='1';const input=primary.querySelector('input'),schedule=()=>requestAnimationFrame(()=>requestAnimationFrame(focusPrimaryImpact));if(input)input.addEventListener('input',schedule);else primary.addEventListener('click',schedule);
  }
  function dimensionMeaning(node){
    const id=node.id||'',shape=node.out||'';
    if(/input|pos_input/.test(id))return 'Axes: batch × token positions. Each entry is an integer index, not a learned vector.';
    if(/scores|mask|softmax|attn_drop/.test(id))return 'Axes: batch × attention heads × query positions × key positions. Each query row describes where that token can look.';
    if(/reshape|rope|repeat_kv|kv_cache/.test(id))return 'Axes: batch × heads × token positions × features per head. The head axis exposes parallel attention channels.';
    if(/request_batch|prefix_pages|block_table|page_alloc|physical_pages|page_gather/.test(id))return 'Paged KV storage separates logical request order from physical GPU location. Page tensors use physical page × head × token slot × head feature axes.';
    if(/draft_propose|draft_sample|target_verify|target_probs|acceptance|rejection|bonus|commit/.test(id))return 'Speculative-decoding values are organized by proposal position and, for probability tensors, by vocabulary candidate. The proposal axis has length γ or γ+1.';
    if(/outliers|smooth_scale|act_quant|weight_quant|quant_error|qkv_quant|dequant|merge_quant|qmlpup|qmlpdown|qhead/.test(id))return 'Quantized linear layers retain batch and token axes. Integer tensors replace the feature axis values with compact codes plus small reconstruction scales.';
    if(/kv_state|k_state|old_read|new_read|state_read|state_write|rank_one|decay|chunk/.test(id))return 'Recurrent memory is organized by batch and head, with fixed feature axes rather than a sequence-growing cache axis.';
    if(/depth_|state_a|state_b|store|attnres/.test(id))return 'Depth memory preserves batch, token, and feature axes while adding a stored-block axis that indexes model depth.';
    if(/qkv|qproj|q_proj|kv_proj|down|cache|up|mlagate|moedown|moeup/.test(id))return 'The final axis holds projected features used by attention or experts; the earlier axes preserve batch and token position.';
    if(/^(head|lm_head)$/.test(id))return 'Axes: batch × token positions × vocabulary. The final axis contains one score for every candidate token.';
    if(/argmax|final_out|gen/.test(id))return 'One predicted token index per batch item, selected from the vocabulary scores.';
    if(/mlpup|mlp_up|gelu|swigate|swiup|swiact/.test(id))return 'Axes: batch × token positions × expanded MLP features. The wider final axis gives the feed-forward network more feature capacity.';
    if(shape)return 'Axes preserve batch and token position; the final axis is the model feature width carried by the residual stream.';
    return 'This step produces a control value or a tensor whose dimensions depend on the current configuration.';
  }
  function lifetime(node){
    const id=node.id||'';
    if(/cache|kv_state|k_state|state_write|decay_apply/.test(id))return 'Persistent inference state. It survives between generated tokens so earlier context does not need to be recomputed.';
    if(/depth_|state_a|state_b|store|attnres/.test(id))return 'Depth memory. It persists across selected blocks in the current forward pass, then is released with that pass.';
    if(/mask|window/.test(id))return 'Temporary structural tensor. It exists for this attention calculation and blocks disallowed key positions.';
    if(/input|pos_input/.test(id))return 'Model input. It is read at the start of the forward pass and used to create embeddings.';
    if(/^(head|lm_head|argmax|final_out|gen)$/.test(id))return 'Prediction-stage value. It exists near the end of the forward pass and drives next-token selection.';
    if(/tok|pos_emb|sinenc/.test(id))return 'Embedding activation. It is created once for this forward pass, then merged into the residual stream.';
    return 'Forward-pass activation. It is produced by this step, consumed downstream, and can be released after backpropagation or inference completes.';
  }
  function nextNode(node,list){
    try{if(typeof flowChildren!=='undefined'&&flowChildren[node.id]){const child=flowChildren[node.id][0],id=typeof child==='string'?child:child.id;return list.find(n=>n.id===id)||null}}catch{}
    const index=list.findIndex(n=>n.id===node.id);return index>=0?list[index+1]||null:null;
  }
  function escapeHtml(value){return String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]))}
  function formulaFor(node){
    return MATH_FORMULAS.find(item=>item.ids.includes(node.id))||{html:'<i>Y</i> = <i>f</i>(<i>X</i>)',note:'This block applies the transformation described above to its input tensor.'};
  }
  function formulaPartsFor(node){
    return (FORMULA_EXPLANATIONS.find(item=>item.ids.includes(node.id))||{parts:[['X','The input to this transformation.'],['f','The operation described in the technical detail above.'],['Y','The output produced by the block.']]}).parts;
  }
  function renderMathExpression(id){
    const node=records().find(item=>item.id===id),card=byId('detail-card');if(!node||!card)return;
    const body=card.querySelector('.detail-body');if(!body)return;
    const estimate=flopEstimate(node),signature=estimate.value+'|'+estimate.formula,current=card.querySelector('.release-math-section');if(current&&current.dataset.node===id&&current.dataset.flops===signature)return;if(current)current.remove();
    const formula=formulaFor(node),section=document.createElement('div');section.className='detail-section release-math-section';section.dataset.node=id;section.dataset.flops=signature;
    const parts=formulaPartsFor(node).map(([term,meaning])=>'<div class="release-equation-term"><dt>'+escapeHtml(term)+'</dt><dd>'+escapeHtml(meaning)+'</dd></div>').join('');
    const flops='<div class="release-flops-detail"><div class="release-flops-heading"><span>Estimated compute</span><strong>'+escapeHtml(formatFlops(estimate.value))+' FLOPs</strong></div><div class="release-flops-scope">'+escapeHtml(estimate.scope)+'</div><code>'+escapeHtml(estimate.formula)+'</code><p>'+escapeHtml(estimate.note)+'</p><small>Counting convention: one multiplication and one addition equal 2 FLOPs. Data movement, indexing, comparisons, and hardware-specific kernel overhead are excluded.</small></div>';
    section.innerHTML='<h3>Mathematical Expression</h3><div class="release-equation" role="math" aria-label="'+escapeHtml(formula.note)+'">'+formula.html+'</div><p class="release-equation-note">'+escapeHtml(formula.note)+'</p>'+flops+'<div class="release-equation-explainer"><h4>What each part means</h4><dl class="release-equation-terms">'+parts+'</dl></div>';
    const technical=[...body.querySelectorAll('.detail-section>h4')].find(title=>title.textContent.trim().toLowerCase().includes('technical detail'));
    if(technical)technical.parentElement.after(section);else body.appendChild(section);
  }
  function ensureActiveMathExpression(){
    const active=nodes().find(node=>node.classList.contains('active'));if(active)renderMathExpression(active.dataset.id);
  }
  function openNodeVariable(id,{openPanel=false}={}){
    const list=records(),node=list.find(item=>item.id===id),body=byId('var-body');if(!node||!body)return;
    setVariableInspectorVisible(true);
    state.selectedVariableNode=id;
    const source=sourceFor(node),variable=inferredVariable(node,source),next=nextNode(node,list),shape=node.out||'shape varies',input=node.in||'model state';
    const meaning=node.tip||node.desc||'The value produced by this stage of the model.';
    const badge=byId('var-line-badge');if(badge)badge.textContent=source.line?'Variable · line '+source.line:'Diagram variable';
    body.innerHTML='<div class="release-var-focus">'+
      '<div class="release-var-identity"><div><span class="release-var-kicker">Selected output</span><code class="release-var-name">'+escapeHtml(variable)+'</code></div><span class="release-var-shape">'+escapeHtml(shape)+'</span></div>'+
      '<div class="release-var-io"><span><b>Input</b> '+escapeHtml(input)+'</span><span><b>Output</b> '+escapeHtml(shape)+'</span></div>'+
      '<section><h3>What it represents</h3><p>'+escapeHtml(meaning)+'</p></section>'+
      '<section><h3>How to read the shape</h3><p>'+escapeHtml(dimensionMeaning(node))+'</p></section>'+
      '<section><h3>When it exists</h3><p>'+escapeHtml(lifetime(node))+'</p></section>'+
      '<section><h3>Produced here</h3><code class="release-var-source">'+escapeHtml((source.line?'Line '+source.line+' · ':'')+(source.text||node.name))+'</code></section>'+
      (next?'<section><h3>Used next by</h3><button type="button" class="release-var-next" data-release-next-node="'+escapeHtml(next.id)+'">'+escapeHtml(next.name)+' <span aria-hidden="true">→</span></button></section>':'')+
      '</div>';
    const inspector=byId('var-inspector');if(inspector)inspector.scrollTop=0;
    if(openPanel&&innerWidth<=768)setPanel('var-inspector');
  }
  function handleVariableSelection(event){
    const next=event.target.closest&&event.target.closest('[data-release-next-node]');
    if(next){const target=document.querySelector('.node-group[data-id="'+CSS.escape(next.dataset.releaseNextNode)+'"]');if(target)target.dispatchEvent(new MouseEvent('click',{bubbles:true}));return}
    const g=event.target.closest&&event.target.closest('.node-group[data-id]');
    if(g){setVariableInspectorVisible(true);const openPanel=event.isTrusted||state.keyboardNode;setTimeout(()=>{openNodeVariable(g.dataset.id,{openPanel});renderMathExpression(g.dataset.id)},0);return}
    const line=event.target.closest&&event.target.closest('.code-line[data-line]');
    if(line){state.selectedVariableNode=null;let available=false;try{const mapped=typeof lineVarMap!=='undefined'&&lineVarMap[Number(line.dataset.line)];available=Boolean(mapped&&mapped.length)}catch{}setVariableInspectorVisible(available);setTimeout(ensureActiveMathExpression,0)}
  }
  function codeLineIsClickable(line){
    if(!line)return false;if(line.matches('.mapped,.any-line'))return true;const number=Number(line.dataset.line);try{return Boolean((typeof lineMap!=='undefined'&&lineMap[number]?.length)||(typeof lineVarMap!=='undefined'&&lineVarMap[number]?.length))}catch{return false}
  }
  function pulseClickableCodeLines(clickedLine){
    const panel=byId('code-panel');if(!panel)return;panel.querySelectorAll('.code-line[data-line]').forEach(line=>line.classList.toggle('release-clickable-target',codeLineIsClickable(line)));
    let hint=byId('release-code-click-hint');if(!hint){hint=document.createElement('div');hint.id='release-code-click-hint';hint.setAttribute('role','status');hint.setAttribute('aria-live','polite');hint.textContent='Outlined lines are clickable';panel.prepend(hint)}
    panel.classList.remove('release-show-clickable');if(clickedLine)clickedLine.classList.remove('release-unclickable-hit');void panel.offsetWidth;panel.classList.add('release-show-clickable');if(clickedLine)clickedLine.classList.add('release-unclickable-hit');
    if(state.clickHintTimer)clearTimeout(state.clickHintTimer);state.clickHintTimer=setTimeout(()=>{panel.classList.remove('release-show-clickable');if(clickedLine)clickedLine.classList.remove('release-unclickable-hit');state.clickHintTimer=null},2000);
  }
  function handleUnmappedCodeClick(event){
    const line=event.target.closest&&event.target.closest('#code-panel .code-line[data-line]');if(!line||codeLineIsClickable(line))return;event.stopPropagation();pulseClickableCodeLines(line);
  }
  function rowPercentBounds(rect){
    if(!rect||rect.height<=0)return {min:18,max:82};const usable=Math.max(0,rect.height-6),minimum=Math.min(112,usable/2);return {min:minimum/rect.height*100,max:(usable-minimum)/rect.height*100};
  }
  function makeLowerPaneMinimizeButtons(){
    const panels=byId('panels');if(!panels)return;
    const add=(paneId,headerSelector,side,property,label)=>{const pane=byId(paneId),header=pane&&pane.querySelector(headerSelector);if(!header)return;const collapsedKey=side+'LowerCollapsed',previousKey=side+'LowerPrevious',layoutClass='release-'+side+'-lower-collapsed';
      const syncCollapsed=()=>{const collapsed=panels.dataset[collapsedKey]==='true';panels.classList.toggle(layoutClass,collapsed);pane.classList.toggle('release-panel-collapsed',collapsed)};syncCollapsed();if(header.querySelector('.release-panel-minimize'))return;
      const control=button('',{'class':'release-panel-minimize','aria-pressed':String(panels.dataset[collapsedKey]==='true')});control.innerHTML='<svg viewBox="0 0 16 16" aria-hidden="true"><path class="release-minimize-line" d="M3 8h10"/><path class="release-restore-chevron" d="m4 10 4-4 4 4"/></svg>';
      const describe=()=>{const collapsed=panels.dataset[collapsedKey]==='true';control.setAttribute('aria-pressed',String(collapsed));control.setAttribute('aria-label',(collapsed?'Restore ':'Minimize ')+label);control.title=(collapsed?'Restore ':'Minimize ')+label};describe();
      control.addEventListener('click',()=>{const collapsed=panels.dataset[collapsedKey]==='true',liveBounds=rowPercentBounds(panels.getBoundingClientRect());if(collapsed){const previous=Math.max(liveBounds.min,Math.min(liveBounds.max,parseFloat(panels.dataset[previousKey])||58));panels.style.setProperty(property,previous+'%');panels.dataset[collapsedKey]='false'}else{const current=parseFloat(getComputedStyle(panels).getPropertyValue(property))||58;panels.dataset[previousKey]=String(current);panels.dataset[collapsedKey]='true'}syncCollapsed();describe()});header.appendChild(control)};
    add('var-inspector','.var-header','left','--left-rh','Variable Inspector');add('detail-card','.detail-header','right','--right-rh','Technical Detail');
  }
  function setupIndependentResize(){
    const panels=byId('panels');if(!panels||panels.classList.contains('release-independent-layout'))return;
    const code=byId('code-panel'),diagram=byId('diagram-area'),inspector=byId('var-inspector'),detail=byId('detail-card'),leftGutter=byId('gh-left'),rightGutter=byId('gh-right'),columnGutter=byId('gv-top'),bottomColumnGutter=byId('gv-bot'),cross=panels.querySelector('.gx');
    if(!code||!diagram||!inspector||!detail||!leftGutter||!rightGutter||!columnGutter)return;
    const left=document.createElement('div'),right=document.createElement('div');left.className='release-pane-column release-left-column';right.className='release-pane-column release-right-column';
    left.append(code,leftGutter,inspector);right.append(diagram,rightGutter,detail);panels.append(left,columnGutter,right);if(bottomColumnGutter)panels.appendChild(bottomColumnGutter);if(cross)panels.appendChild(cross);panels.classList.add('release-independent-layout');
    let active=null,target=null;
    panels.addEventListener('mousedown',event=>{const gutter=event.target.closest&&event.target.closest('#gv-top,#gh-left,#gh-right');if(!gutter)return;event.preventDefault();event.stopImmediatePropagation();const vertical=gutter.id==='gv-top';if(!vertical){const side=gutter.id==='gh-left'?'left':'right',pane=byId(side==='left'?'var-inspector':'detail-card'),minimize=pane&&pane.querySelector('.release-panel-minimize');panels.dataset[side+'LowerCollapsed']='false';panels.classList.remove('release-'+side+'-lower-collapsed');if(pane)pane.classList.remove('release-panel-collapsed');if(minimize){minimize.setAttribute('aria-pressed','false');minimize.setAttribute('aria-label','Minimize '+(side==='left'?'Variable Inspector':'Technical Detail'));minimize.title=minimize.getAttribute('aria-label')}}active=vertical?'--cw':gutter.id==='gh-left'?'--left-rh':'--right-rh';target=gutter;target.classList.add('drag');document.body.style.userSelect='none';document.body.style.cursor=vertical?'col-resize':'row-resize'},true);
    document.addEventListener('mousemove',event=>{if(!active)return;const rect=panels.getBoundingClientRect(),vertical=active==='--cw',bounds=vertical?{min:18,max:82}:rowPercentBounds(rect),position=vertical?(event.clientX-rect.left)/rect.width*100:(event.clientY-rect.top)/rect.height*100,value=Math.max(bounds.min,Math.min(bounds.max,position));panels.style.setProperty(active,value+'%');if(target){target.setAttribute('aria-valuemin',String(Math.round(bounds.min)));target.setAttribute('aria-valuemax',String(Math.round(bounds.max)));target.setAttribute('aria-valuenow',String(Math.round(value)))}});
    document.addEventListener('mouseup',()=>{if(!active)return;if(target)target.classList.remove('drag');active=target=null;document.body.style.userSelect='';document.body.style.cursor=''});
  }
  function decorateSwitches(){
    document.querySelectorAll('.toggle-wrap,[id$="cache-toggle"]').forEach(sw=>{if(sw.tagName==='INPUT')return;sw.tabIndex=0;sw.setAttribute('role','switch');const sync=()=>{const visual=sw.querySelector('.toggle');sw.setAttribute('aria-checked',String((visual&&visual.classList.contains('on'))||sw.classList.contains('on')||sw.classList.contains('active')));const label=sw.querySelector('label');if(label)sw.setAttribute('aria-label',label.textContent.trim())};sync();if(!sw.dataset.releaseSwitch){sw.dataset.releaseSwitch='1';sw.addEventListener('click',()=>setTimeout(sync));sw.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();sw.click()}})}});
  }
  function decorateGutters(){
    document.querySelectorAll('#panels .gutter:not(.gx)').forEach(g=>{if(g.id==='gv-bot'||g.dataset.releaseA11y)return;g.dataset.releaseA11y='1';g.tabIndex=0;g.setAttribute('role','separator');const vertical=g.classList.contains('gv'),prop=vertical?'--cw':g.id==='gh-left'?'--left-rh':'--right-rh',panels=byId('panels'),bounds=vertical?{min:18,max:82}:rowPercentBounds(panels&&panels.getBoundingClientRect());g.setAttribute('aria-orientation',vertical?'vertical':'horizontal');g.setAttribute('aria-valuemin',String(Math.round(bounds.min)));g.setAttribute('aria-valuemax',String(Math.round(bounds.max)));g.setAttribute('aria-label',vertical?'Resize left and right columns':g.id==='gh-left'?'Resize code and variable panels':'Resize diagram and explanation panels');g.addEventListener('keydown',e=>{const keys=vertical?['ArrowLeft','ArrowRight']:['ArrowUp','ArrowDown'];if(!keys.includes(e.key))return;e.preventDefault();const liveBounds=vertical?{min:18,max:82}:rowPercentBounds(panels&&panels.getBoundingClientRect()),raw=getComputedStyle(panels).getPropertyValue(prop)||(vertical?'42%':'58%');let value=parseFloat(raw)||50;value+=((e.key==='ArrowRight'||e.key==='ArrowDown')?2:-2);value=Math.max(liveBounds.min,Math.min(liveBounds.max,value));panels.style.setProperty(prop,value+'%');g.setAttribute('aria-valuemin',String(Math.round(liveBounds.min)));g.setAttribute('aria-valuemax',String(Math.round(liveBounds.max)));g.setAttribute('aria-valuenow',String(Math.round(value)))})});
  }
  function decorate(){if(state.decorating)return;state.decorating=true;requestAnimationFrame(()=>{makeDiagramFlags();makeLowerPaneMinimizeButtons();decorateLabels();decorateNodes();decorateSwitches();decorateGutters();if(state.selectedVariableNode&&!document.querySelector('.release-var-focus'))openNodeVariable(state.selectedVariableNode);ensureActiveMathExpression();state.decorating=false})}
  function init(){
    makeHyperparameterModal();makeLearningVideoModal();organizeTopNav();makeBar();setupIndependentResize();makeDiagramFlags();makeLowerPaneMinimizeButtons();setupPrimaryImpactFocus();setTensorSizes(state.showTensorSizes);setCodeVariables(state.showCodeVariables);setFlops(state.showFlops);const body=byId('var-body');if(body)body.setAttribute('aria-live','polite'); decorate(); setPanel(state.panel); document.addEventListener('click',handleUnmappedCodeClick,true);document.addEventListener('click',handleVariableSelection); setMode('guided');window.setTimeout(openTopicResourcesOnVisit,240);
    const panels=byId('panels');if(panels)new MutationObserver(decorate).observe(panels,{childList:true,subtree:true});
    addEventListener('resize',()=>{makeLowerPaneMinimizeButtons();if(innerWidth<=768)setPanel(state.panel)});
    window.__visualizerRelease={state,go,setMode,setPanel,setTensorSizes,setCodeVariables,setFlops,setVariableInspectorVisible,openNodeVariable,renderMathExpression,flopEstimate,flopContext,focusPrimaryImpact,pulseClickableCodeLines,walkthroughNodes,decorate,steps:walkthroughNodes};
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();

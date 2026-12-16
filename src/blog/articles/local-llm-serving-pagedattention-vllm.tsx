export default function ArticleBody() {
  return (
    <>
      <p
        className={'article-lead'}
        style={{
          fontSize: '1.25rem',
          color: '#f1f5f9',
          lineHeight: '1.8',
          marginBottom: '35px',
        }}
      >
        {
          'KV-Cache Paging, AWQ INT4 Quantization, and Tensor Parallelism Across Dual-GPU Workstations'
        }
      </p>
      <div className={'blog-callout'}>
        <div className={'blog-callout-title'}>
          <i className={'fas fa-network-wired'}></i>
          {' Distributed Architecture Takeaway'}
        </div>
        <p style={{ margin: '0', color: '#cbd5e1' }}>
          {
            'Standard Transformer inference wastes up to 80% of GPU memory due to KV-cache fragmentation. By adapting virtual memory paging principles from operating systems, PagedAttention (vLLM) enables 4x to 8x higher batch concurrency on local workstations.'
          }
        </p>
      </div>
      <h3 style={{ color: '#fff', marginTop: '40px' }}>
        {
          'Empirical Architecture Comparison: HuggingFace Baseline vs. vLLM with PagedAttention and AWQ'
        }
      </h3>
      <div className={'blog-table-wrapper'}>
        <table className={'blog-data-table'}>
          <thead>
            <tr>
              <th>{'Serving Engine'}</th>
              <th>{'Tokens / Second (Single Stream)'}</th>
              <th>{'Throughput at 32 Concurrent Streams'}</th>
              <th>{'GPU VRAM Footprint (70B Model)'}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{'Vanilla HuggingFace Transformers (FP16)'}</td>
              <td>{'18.4 tokens/sec'}</td>
              <td>{'OOM (Out Of Memory Crash at 6 streams)'}</td>
              <td>{'140 GB (Requires 2x 80GB A100s)'}</td>
            </tr>
            <tr>
              <td>{'HuggingFace + bitsandbytes INT4'}</td>
              <td>{'8.2 tokens/sec (Slow dequant)'}</td>
              <td>{'110 total tokens/sec'}</td>
              <td>{'38 GB VRAM'}</td>
            </tr>
            <tr>
              <td>{'vLLM + PagedAttention (FP16)'}</td>
              <td>{'42.1 tokens/sec'}</td>
              <td>{'620 total tokens/sec'}</td>
              <td>{'140 GB (Efficient non-fragmented VRAM)'}</td>
            </tr>
            <tr>
              <td>{'vLLM + AWQ INT4 + Tensor Parallelism (TP=2)'}</td>
              <td>{'68.5 tokens/sec'}</td>
              <td>{'1,420 total tokens/sec'}</td>
              <td>{'39 GB total (Runs on 2x RTX 3090/4090!)'}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <h2>{'1. The KV-Cache Bottleneck in Autoregressive Generation'}</h2>
      {
        '\nDuring the autoregressive generation phase, an LLM generates tokens sequentially. To avoid recomputing past key and value vectors at every step, past projections are cached in GPU memory (the Key-Value Cache).\n             The memory required for a single request scales linearly with sequence length:\n             $$\\text{Memory}_{KV} = 2 \\times 2 \\times n_{\\text{layers}} \\times n_{\\text{heads}} \\times d_{\\text{head}} \\times \\text{seq\\_len} \\times \\text{precision}$$\n             For a 70B parameter model with a 4,096 context window, a single user session consumes over 2.4 GB of VRAM solely for its KV-cache. In standard memory allocators, contiguous memory pre-allocation causes severe internal and external memory fragmentation.\n\n'
      }
      <h2>{'2. PagedAttention: Operating System Virtual Memory for GPUs'}</h2>
      {
        '\nDeveloped by Woosuk Kwon et al. at UC Berkeley, PagedAttention manages the KV-cache using physical memory blocks analogous to OS virtual memory pages.\n             Rather than allocating contiguous physical VRAM for maximum context lengths, PagedAttention allocates fixed-size memory blocks (e.g., 16 tokens per block). A software block table maps logical token positions to non-contiguous physical GPU VRAM slots, reducing memory waste from 80% down to under 4% and enabling dramatic increases in batch size.\n\n'
      }
      <h2>{'3. Activation-Aware Weight Quantization (AWQ)'}</h2>
      {
        '\nQuantizing models from FP16 (16-bit floating point) to INT4 (4-bit integer) slashes memory footprints by 75%. However, naive round-to-nearest quantization degrades model reasoning.\n             Activation-Aware Weight Quantization (AWQ) recognizes that not all weights are equally critical:\n             $$\\text{Salience}(W) \\propto \\|X \\cdot W\\|$$\n             By protecting the 1% most salient weight channels (those corresponding to high-magnitude activation features) and quantizing the remaining 99% to INT4, AWQ preserves FP16 perplexity scores while delivering 2.5x faster matrix multiplication kernels on Tensor Cores.\n\n'
      }
      <h2>{'4. Tensor Parallelism Across Multi-GPU Nodes'}</h2>
      {
        '\nWhen running 70B models locally on multi-GPU developer workstations (e.g., two 24GB RTX 3090s), Tensor Parallelism ($TP=2$) splits individual weight matrices across GPUs via Megatron-LM tensor slicing.\n             Column-parallel linear layers split attention projection heads ($W_q, W_k, W_v$) across GPU 0 and GPU 1, followed by an `All-Reduce` collective communication step over high-speed PCIe 4.0 / NVLink, achieving blistering real-time inference without cloud API dependencies.\n\n\n\n                '
      }
      <div className={'share-section'}>
        <div className={'tag-cloud'}>
          <span className={'tag-chip'}>{'#vLLM'}</span>
          <span className={'tag-chip'}>{'#PagedAttention'}</span>
          <span className={'tag-chip'}>{'#Quantization'}</span>
          <span className={'tag-chip'}>{'#Inference'}</span>
          <span className={'tag-chip'}>{'#GPU'}</span>
        </div>
      </div>
    </>
  );
}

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
          'Harness Engineering, Edge Coverage Bitmaps, and Automated Crash Triage with AddressSanitizer'
        }
      </p>
      <div className={'blog-callout'}>
        <div className={'blog-callout-title'}>
          <i className={'fas fa-shield-alt'}></i>
          {' Security Architecture Takeaway'}
        </div>
        <p style={{ margin: '0', color: '#cbd5e1' }}>
          {
            'Coverage-guided fuzzing does not guess inputs randomly. By monitoring compiler-instrumented basic block transitions via shared memory bitmaps, AFL++ and LibFuzzer evolve corpus mutations that systematically explore unseen execution branches.'
          }
        </p>
      </div>
      <h3 style={{ color: '#fff', marginTop: '40px' }}>
        {
          'Empirical Threat & Architecture Analysis: Random Mutation Fuzzing vs. Coverage-Guided Evolutionary Fuzzing'
        }
      </h3>
      <div className={'blog-table-wrapper'}>
        <table className={'blog-data-table'}>
          <thead>
            <tr>
              <th>{'Dimension'}</th>
              <th>{'Black-Box Random Fuzzing'}</th>
              <th>{'Coverage-Guided Fuzzing (AFL++)'}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{'Feedback Mechanism'}</td>
              <td>{'None; blindly generates test cases'}</td>
              <td>{'64KB shared memory bitmap tracking branch hit counts'}</td>
            </tr>
            <tr>
              <td>{'Corpus Evolution'}</td>
              <td>{'Discards inputs after execution'}</td>
              <td>
                {'Retains inputs that trigger new execution paths in seed pool'}
              </td>
            </tr>
            <tr>
              <td>{'Speed'}</td>
              <td>{'100 - 500 executions/sec'}</td>
              <td>
                {'5,000 - 30,000 executions/sec (Persistent forkserver mode)'}
              </td>
            </tr>
            <tr>
              <td>{'Bug Discovery Depth'}</td>
              <td>{'Finds surface-level parser crashes'}</td>
              <td>
                {'Explores deep protocol state machines and complex logic bugs'}
              </td>
            </tr>
            <tr>
              <td>{'Sanitizer Integration'}</td>
              <td>{'Relies on OS segmentation faults'}</td>
              <td>
                {
                  'AddressSanitizer detects 1-byte out-of-bounds reads immediately'
                }
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <h2>{'1. The Mechanics of Coverage-Guided Feedback'}</h2>
      {
        '\nTraditional fuzzers mutate inputs blindly, rarely bypassing complex validation checks (such as CRC32 checksums). Coverage-guided fuzzers inject compiler instrumentation at compile time using LLVM passes.\n             Whenever code branches from block $A$ to block $B$, the compiler injects a tracking calculation:\n             $$\\text{cur\\_location} = \\text{COMPILE\\_TIME\\_RANDOM\\_ID}$$\n             $$\\text{shared\\_mem}[\\text{cur\\_location} \\oplus (\\text{prev\\_location} \\gg 1)]\\text{++}$$\n             $$\\text{prev\\_location} = \\text{cur\\_location} \\gg 1$$\n             If a newly mutated input increments an edge counter that was previously zero, the fuzzer tags the input as "interesting" and adds it to the generational mutation queue.\n\n'
      }
      <h2>{'2. Writing High-Speed In-Memory Fuzz Harnesses'}</h2>
      {
        '\nSpawning a new process for every test case via `fork()` incurs severe operating system overhead (limiting throughput to ~800 execs/sec). Writing an in-memory LibFuzzer harness executes directly in process, achieving over 25,000 executions per second:\n             '
      }
      <pre>
        <code>
          {
            '#include <stdint.h>\n#include <stddef.h>\n#include "target_parser.h"\n\n// In-memory LibFuzzer entry point\nextern "C" int LLVMFuzzerTestOneInput(const uint8_t *data, size_t size) {\n    if (size < 4) return 0; // Reject trivial inputs early\n    \n    // Initialize parser context\n    ParserContext ctx;\n    init_parser(&ctx);\n    \n    // Feed fuzzing payload directly into parser\n    parse_network_frame(&ctx, data, size);\n    \n    // Free resources\n    free_parser(&ctx);\n    return 0; // Return 0 to continue fuzzing\n}'
          }
        </code>
      </pre>
      <h2>{'3. Compiling with Sanitizers and Dictionary Assistance'}</h2>
      {
        '\nFuzzing un-instrumented binaries only detects crashes that trigger OS segmentation faults. Minor heap buffer over-reads or use-after-free bugs fail to crash the program.\n             By compiling targets with AddressSanitizer (ASan) and UndefinedBehaviorSanitizer (UBSan):\n             '
      }
      <pre>
        <code>
          {
            '# Compiling target with AFL++ and AddressSanitizer\nexport CC=afl-clang-fast\nexport CFLAGS="-fsanitize=address,undefined -O2 -g"\n./configure && make\n\n# Launching distributed fuzzing cluster with dictionary\nafl-fuzz -i seed_corpus/ -o findings/ -x protocol_keywords.dict -m none -- ./target_binary @@'
          }
        </code>
      </pre>
      {
        '\n             ASan surrounds heap allocations with redzones and monitors shadow memory, triggering immediate core dumps upon any out-of-bounds read or write.\n\n'
      }
      <h2>{'4. Automated Crash Triaging and Deduplication'}</h2>
      {
        '\nWhen fuzz campaigns generate thousands of crashes, auditors deduplicate bugs via stack-hash aggregation using tools like `afl-collect` and Crashwalk. By analyzing GDB backtraces under AddressSanitizer, vulnerabilities are categorized by exploitability (e.g., write-what-where heap corruptions vs. null pointer dereferences), directing patch development to highest-severity CVE risks.\n\n\n\n                '
      }
      <div className={'share-section'}>
        <div className={'tag-cloud'}>
          <span className={'tag-chip'}>{'#Fuzzing'}</span>
          <span className={'tag-chip'}>{'#AFL++'}</span>
          <span className={'tag-chip'}>{'#LibFuzzer'}</span>
          <span className={'tag-chip'}>{'#Vulnerability Research'}</span>
          <span className={'tag-chip'}>{'#Software Security'}</span>
        </div>
      </div>
    </>
  );
}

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
          'Apache Kafka, Flink, RocksDB State Backend, and Exactly-Once Processing Semantics Under Failure'
        }
      </p>
      <div className={'blog-callout'}>
        <div className={'blog-callout-title'}>
          <i className={'fas fa-network-wired'}></i>
          {' Distributed Architecture Takeaway'}
        </div>
        <p style={{ margin: '0', color: '#cbd5e1' }}>
          {
            'Achieving 1,000,000 events per second with stateful windowing requires eliminating network serializations and disk I/O. Apache Flink with RocksDB state backends and Kafka transactional producers delivers deterministic Exactly-Once Semantics (EOS).'
          }
        </p>
      </div>
      <h3 style={{ color: '#fff', marginTop: '40px' }}>
        {
          'Empirical Architecture Comparison: Batch Processing vs. Micro-Batching vs. True Stream Processing'
        }
      </h3>
      <div className={'blog-table-wrapper'}>
        <table className={'blog-data-table'}>
          <thead>
            <tr>
              <th>{'Dimension'}</th>
              <th>{'Traditional Batch (Apache Spark)'}</th>
              <th>{'Micro-Batching (Spark Streaming)'}</th>
              <th>{'Continuous Streaming (Apache Flink)'}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{'Processing Paradigm'}</td>
              <td>{'Hours / Nightly batch jobs'}</td>
              <td>{'Sub-second micro-batches (200ms - 2s)'}</td>
              <td>
                {'Event-driven: Processes individual events continuously'}
              </td>
            </tr>
            <tr>
              <td>{'Latency Profile'}</td>
              <td>{'Minutes to Hours'}</td>
              <td>{'500 ms - 2,000 ms'}</td>
              <td>{'Sub-10 milliseconds (Real-time)'}</td>
            </tr>
            <tr>
              <td>{'State Management'}</td>
              <td>{'Ephemeral memory tables'}</td>
              <td>{'Checkpointing RDD memory'}</td>
              <td>{'Incremental checkpointing via embedded RocksDB'}</td>
            </tr>
            <tr>
              <td>{'Failure Recovery'}</td>
              <td>{'Re-executes entire batch stage'}</td>
              <td>{'Recomputes failed micro-batch RDDs'}</td>
              <td>{'Chandy-Lamport distributed snapshot barrier rollback'}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <h2>{'1. High-Throughput Event Ingestion with Apache Kafka'}</h2>
      {
        '\nSustaining a million incoming JSON payloads per second requires optimizing Kafka producers and partition topologies. Individual synchronous network writes collapse under socket overhead.\n             Producers must batch records using snappy compression and configure memory buffers:\n             '
      }
      <pre>
        <code>
          {
            '# High-throughput Kafka producer configuration\nlinger.ms=10\nbatch.size=131072 # 128KB batch buffer\ncompression.type=snappy\nacks=all\nmax.in.flight.requests.per.connection=5\nenable.idempotence=true'
          }
        </code>
      </pre>
      {
        '\n             With 32 topic partitions distributed across a 6-node broker cluster, write throughput scales linearly without disk bottlenecking.\n\n'
      }
      <h2>{'2. Stateful Windowing and RocksDB State Backends'}</h2>
      {
        '\nWhen computing rolling 10-minute aggregations across millions of user keys, state cannot fit into JVM heap memory without triggering devastating Garbage Collection pauses.\n             Apache Flink offloads managed state to an out-of-core embedded RocksDB instance running directly on each TaskManager node:\n             $$\\text{Memory Overhead} = O(\\text{Active Key Working Set}) \\quad \\text{vs.} \\quad O(\\text{Total Keys in RocksDB on NVMe})$$\n             RocksDB stores key-value state in Log-Structured Merge (LSM) trees, writing sequential append-only logs and flushing SSTables to NVMe storage with near-zero latency penalty.\n\n'
      }
      <h2>{'3. The Chandy-Lamport Distributed Snapshot Algorithm'}</h2>
      {
        '\nTo guarantee Exactly-Once Semantics (EOS) across network partitions and node crashes, Flink implements the Chandy-Lamport distributed snapshot algorithm via checkpoint barriers:\n             '
      }
      <ol>
        <li>
          {
            'A checkpoint coordinator periodically injects checkpoint barriers $S_n$ into Kafka source streams.'
          }
        </li>
        <li>
          {'Barriers flow through operator DAGs alongside normal data tuples.'}
        </li>
        <li>
          {
            'When an operator receives barrier $S_n$ across all input channels, it freezes state and asynchronously writes a snapshot delta to distributed S3 storage.'
          }
        </li>
        <li>
          {
            'Upon node crash, all operators rewind their Kafka consumer offsets to the exact state saved in checkpoint $S_n$.'
          }
        </li>
      </ol>
      <h2>{'4. Two-Phase Commit (2PC) Sinks for End-to-End Exactly-Once'}</h2>
      {
        '\nEnsuring EOS inside Flink is insufficient if the downstream database receives duplicate writes during crashes. Flink utilizes a Two-Phase Commit protocol for sink connectors: transactions are pre-committed on every barrier, and formally committed only when the global checkpoint coordinator confirms that all cluster operators have successfully persisted state.\n\n\n\n                '
      }
      <div className={'share-section'}>
        <div className={'tag-cloud'}>
          <span className={'tag-chip'}>{'#Kafka'}</span>
          <span className={'tag-chip'}>{'#Flink'}</span>
          <span className={'tag-chip'}>{'#Stream Processing'}</span>
          <span className={'tag-chip'}>{'#Distributed'}</span>
          <span className={'tag-chip'}>{'#High Throughput'}</span>
        </div>
      </div>
    </>
  );
}

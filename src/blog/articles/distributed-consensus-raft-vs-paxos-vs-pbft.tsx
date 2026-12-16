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
          'Leader Election, Quorum Quakes, State Machine Replication, and Byzantine Fault Tolerance'
        }
      </p>
      <div className={'blog-callout'}>
        <div className={'blog-callout-title'}>
          <i className={'fas fa-network-wired'}></i>
          {' Distributed Architecture Takeaway'}
        </div>
        <p style={{ margin: '0', color: '#cbd5e1' }}>
          {
            'Distributed consensus is the bedrock of reliable cloud infrastructure. Whether orchestrating Kubernetes via etcd (Raft) or securing decentralized ledgers (PBFT), consensus algorithms guarantee that distributed state machines agree on log order despite node crashes.'
          }
        </p>
      </div>
      <h3 style={{ color: '#fff', marginTop: '40px' }}>
        {
          'Empirical Architecture Comparison: Consensus Protocol Matrix: Paxos, Raft, and PBFT'
        }
      </h3>
      <div className={'blog-table-wrapper'}>
        <table className={'blog-data-table'}>
          <thead>
            <tr>
              <th>{'Protocol Attribute'}</th>
              <th>{'Multi-Paxos'}</th>
              <th>{'Raft (etcd / Consul)'}</th>
              <th>{'Practical Byzantine Fault Tolerance (PBFT)'}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{'Fault Model'}</td>
              <td>{'Crash-Fault-Tolerant (CFT)'}</td>
              <td>{'Crash-Fault-Tolerant (CFT)'}</td>
              <td>
                {'Byzantine-Fault-Tolerant (BFT - Malicious/Lying nodes)'}
              </td>
            </tr>
            <tr>
              <td>{'Fault Tolerance Quorum'}</td>
              <td>{'$N \\ge 2F + 1$ (Tolerates $F$ crash failures)'}</td>
              <td>{'$N \\ge 2F + 1$ (Tolerates $F$ crash failures)'}</td>
              <td>
                {'$N \\ge 3F + 1$ (Tolerates $F$ malicious Byzantine nodes)'}
              </td>
            </tr>
            <tr>
              <td>{'Leader Role'}</td>
              <td>{'Weak leader or leaderless'}</td>
              <td>
                {'Strong leader: All writes flow strictly through leader'}
              </td>
              <td>{'Primary node with multi-phase view change protocol'}</td>
            </tr>
            <tr>
              <td>{'Message Complexity'}</td>
              <td>{'$O(N)$ normal case, $O(N^2)$ recovery'}</td>
              <td>{'$O(N)$ heartbeat and append entries'}</td>
              <td>{'$O(N^2)$ due to Prepare and Commit broadcast phases'}</td>
            </tr>
            <tr>
              <td>{'Understandability'}</td>
              <td>{'Notoriously difficult to understand/implement'}</td>
              <td>
                {'Designed explicitly for understandability and decomposition'}
              </td>
              <td>{'Complex 3-phase commit state machine'}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <h2>{'1. The Fundamental Consensus Problem in Asynchronous Networks'}</h2>
      {
        '\nIn 1985, Fischer, Lynch, and Paterson (FLP Impossibility Result) proved that in an asynchronous network, no deterministic consensus protocol can guarantee both Safety and Liveness if even a single node can experience unannounced crash failures.\n             Practical distributed protocols sidestep FLP by introducing weak synchrony assumptions—specifically, partial synchrony where message delivery delays are bounded by an unknown upper limit $\\Delta$.\n\n'
      }
      <h2>{'2. The Raft Protocol: Strong Leader and Log Invariants'}</h2>
      {
        '\nDesigned by Diego Ongaro and John Ousterhout at Stanford, Raft decomposes consensus into three discrete sub-problems:\n             '
      }
      <ul>
        <li>
          <strong>{'Leader Election:'}</strong>
          {
            ' Nodes operate in one of three states: Follower, Candidate, or Leader. If heartbeat timeouts expire, a follower increments its term and requests votes. A candidate wins if it secures votes from a majority of nodes: $\\lfloor N/2 \\rfloor + 1$.'
          }
        </li>
        <li>
          <strong>{'Log Replication:'}</strong>
          {
            ' The leader accepts client proposals, writes them to its local append-only WAL, and sends `AppendEntries` RPCs to followers.'
          }
        </li>
        <li>
          <strong>{'Safety Invariant:'}</strong>
          {
            ' If a log entry is committed at term $T$, it will be present in the logs of all leaders for all terms $> T$.'
          }
        </li>
      </ul>
      <h2>{'3. Network Partitions & Split-Brain Mitigation'}</h2>
      {
        '\nConsider a 5-node cluster $\\{A, B, C, D, E\\}$ partitioned into two subnets: $\\{A, B\\}$ and $\\{C, D, E\\}$. If node $A$ was leader, it cannot commit any client transactions because it can only communicate with $B$ ($2/5$ nodes, failing the majority quorum requirement).\n             Meanwhile, partition $\\{C, D, E\\}$ holds $3/5$ nodes, elects a new leader (e.g., node $C$), and continues committing transactions safely. When the network partition heals, nodes $A$ and $B$ detect the higher term number from $C$, step down to followers, and truncate uncommitted log entries to match the authoritative leader log.\n\n'
      }
      <h2>
        {
          '4. Practical Byzantine Fault Tolerance (PBFT) in Hostile Environments'
        }
      </h2>
      {
        '\nCrash fault tolerance assumes nodes are honest (they either execute correctly or crash silently). In adversarial environments, compromised nodes can transmit conflicting messages to different peers (Byzantine behavior).\n             PBFT resolves this using a three-phase commit process: Pre-Prepare, Prepare, and Commit. Nodes broadcast signed cryptographic votes at every phase. Because $N \\ge 3F + 1$, the intersection of any two quorums contains at least $F + 1$ honest nodes, guaranteeing deterministic agreement even if $F$ nodes act maliciously.\n\n\n\n                '
      }
      <div className={'share-section'}>
        <div className={'tag-cloud'}>
          <span className={'tag-chip'}>{'#Consensus'}</span>
          <span className={'tag-chip'}>{'#Raft'}</span>
          <span className={'tag-chip'}>{'#Paxos'}</span>
          <span className={'tag-chip'}>{'#PBFT'}</span>
          <span className={'tag-chip'}>{'#Distributed Systems'}</span>
        </div>
      </div>
    </>
  );
}

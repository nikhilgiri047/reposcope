'use strict';

function dependencyTreeAnalysis(packages) {
  const nodes = packages.map(p => ({ id: p.name, size: p.size || 1 }));
  const edges = [];
  const pkgMap = new Map();
  for (const p of packages) pkgMap.set(p.name, p);
  for (const p of packages) {
    for (const dep of p.dependencies || []) {
      edges.push({ from: dep.to, to: p.name });
      if (pkgMap.has(dep.to)) pkgMap.get(dep.to).parentCount = (pkgMap.get(dep.to).parentCount || 0) + 1;
    }
  }
  const circular = [];
  const visiting = new Set();
  function dfs(node, path) {
    if (visiting.has(node)) { circular.push([...path, node]); return; }
    visiting.add(node);
    const pkg = pkgMap.get(node);
    if (pkg && pkg.dependencies) for (const dep of pkg.dependencies) dfs(dep.to, [...path, node]);
    visiting.delete(node);
  }
  for (const p of packages) dfs(p.name, []);
  const hasCircular = circular.length > 0;
  const levels = [];
  let remaining = new Set(packages.map(p => p.name));
  while (remaining.size > 0) {
    const roots = [...remaining].filter(p => !pkgMap.has(p) || !pkgMap.get(p).dependencies || pkgMap.get(p).dependencies.length === 0);
    if (roots.length === 0) break;
    for (const root of roots) remaining.delete(root);
    levels.push([...roots]);
  }
  return { nodes, edges, circular: circular.length, hasCircular, levels: levels.length, pkgMap };
}

function conflictDetection(packages) {
  const issues = [];
  const versionMap = new Map();
  for (const p of packages) {
    for (const dep of p.dependencies || []) {
      const key = dep.to;
      if (!versionMap.has(key)) versionMap.set(key, []);
      versionMap.get(key).push({ pkg: p.name, version: dep.version });
    }
  }
  for (const [version, entries] of versionMap) {
    if (entries.length > 1) {
      issues.push({ type: 'VERSION_CONFLICT', version, packages: entries.map(e => e.pkg) });
    }
  }
  return { issues, conflictCount: issues.length };
}

function versionCompatibilityAnalysis(packages) {
  const compatibility = { compatible: true, issues: [] };
  for (const p of packages) {
    for (const dep of p.dependencies || []) {
      if (dep.version && dep.version.match(/^[\^~]/)) {
        compatibility.issues.push({ type: 'TILDE_VERSION', package: p.name, dep: dep.to });
        compatibility.compatible = false;
      }
    }
  }
  return compatibility;
}

// ====== ADVANCED GRAPH THEORY ALGORITHMS ======

// PageRank - find structurally important files
function pageRank(packages, dampingFactor = 0.85, maxIterations = 100, tolerance = 1e-6) {
  const nodes = packages.map(p => p.name);
  const n = nodes.length;
  if (n === 0) return [];
  
  // Build adjacency list (directed: dependency -> dependent)
  const adj = new Map();
  const outDegree = new Map();
  for (const node of nodes) { adj.set(node, []); outDegree.set(node, 0); }
  for (const p of packages) {
    for (const dep of p.dependencies || []) {
      if (adj.has(dep.to)) {
        adj.get(dep.to).push(p.name);
        outDegree.set(dep.to, outDegree.get(dep.to) + 1);
      }
    }
  }
  
  // Initialize
  let ranks = new Map(nodes.map(n => [n, 1 / n]));
  
  for (let iter = 0; iter < maxIterations; iter++) {
    const newRanks = new Map();
    let maxDiff = 0;
    for (const node of nodes) {
      let sum = 0;
      for (const predecessor of adj.get(node)) {
        sum += (ranks.get(predecessor) || 0) / Math.max(1, outDegree.get(predecessor) || 1);
      }
      const newRank = (1 - dampingFactor) / n + dampingFactor * sum;
      newRanks.set(node, newRank);
      maxDiff = Math.max(maxDiff, Math.abs(newRank - (ranks.get(node) || 0)));
    }
    ranks = newRanks;
    if (maxDiff < tolerance) break;
  }
  
  return nodes.map(node => ({ name: node, rank: Math.round(ranks.get(node) * 10000) / 10000 }))
    .sort((a, b) => b.rank - a.rank);
}

// Betweenness centrality - find bridge/bottleneck files
function betweennessCentrality(packages) {
  const nodes = packages.map(p => p.name);
  const adj = new Map();
  for (const node of nodes) adj.set(node, []);
  for (const p of packages) {
    for (const dep of p.dependencies || []) {
      if (adj.has(dep.to)) adj.get(dep.to).push(p.name);
    }
  }
  
  const centrality = new Map(nodes.map(n => [n, 0]));
  
  for (const source of nodes) {
    // BFS to find shortest paths
    const dist = new Map([[source, 0]]);
    const pred = new Map(nodes.map(n => [n, []]));
    const sigma = new Map([[source, 1]]);
    const queue = [source];
    const order = [];
    
    while (queue.length > 0) {
      const v = queue.shift();
      order.push(v);
      for (const w of adj.get(v) || []) {
        if (!dist.has(w)) {
          dist.set(w, dist.get(v) + 1);
          queue.push(w);
        }
        if (dist.get(w) === dist.get(v) + 1) {
          sigma.set(w, (sigma.get(w) || 0) + (sigma.get(v) || 0));
          pred.get(w).push(v);
        }
      }
    }
    
    const delta = new Map(nodes.map(n => [n, 0]));
    for (const w of order.reverse()) {
      for (const v of pred.get(w)) {
        delta.set(v, delta.get(v) + (sigma.get(v) / sigma.get(w)) * (1 + delta.get(w)));
      }
      if (w !== source) {
        centrality.set(w, centrality.get(w) + delta.get(w));
      }
    }
  }
  
  return nodes.map(node => ({ name: node, centrality: Math.round(centrality.get(node) * 10000) / 10000 }))
    .sort((a, b) => b.centrality - a.centrality);
}

// Strongly connected components (Tarjan's algorithm) - find circular dependency groups
function stronglyConnectedComponents(packages) {
  const nodes = packages.map(p => p.name);
  const adj = new Map();
  for (const node of nodes) adj.set(node, []);
  for (const p of packages) {
    for (const dep of p.dependencies || []) {
      if (adj.has(dep.to)) adj.get(dep.to).push(p.name);
    }
  }
  
  let index = 0;
  const indices = new Map();
  const lowlink = new Map();
  const onStack = new Map();
  const stack = [];
  const result = [];
  
  function strongConnect(v) {
    indices.set(v, index);
    lowlink.set(v, index);
    index++;
    stack.push(v);
    onStack.set(v, true);
    
    for (const w of adj.get(v) || []) {
      if (!indices.has(w)) {
        strongConnect(w);
        lowlink.set(v, Math.min(lowlink.get(v), lowlink.get(w)));
      } else if (onStack.get(w)) {
        lowlink.set(v, Math.min(lowlink.get(v), indices.get(w)));
      }
    }
    
    if (lowlink.get(v) === indices.get(v)) {
      const component = [];
      let w;
      do {
        w = stack.pop();
        onStack.set(w, false);
        component.push(w);
      } while (w !== v);
      result.push(component);
    }
  }
  
  for (const node of nodes) {
    if (!indices.has(node)) strongConnect(node);
  }
  
  // Filter to only non-trivial components (size > 1 or self-loop)
  const nonTrivial = result.filter(comp => {
    if (comp.length > 1) return true;
    // Check for self-loop
    const node = comp[0];
    return (adj.get(node) || []).includes(node);
  });
  
  return { components: nonTrivial, totalComponents: result.length, circularGroups: nonTrivial.length };
}

// Louvain community detection - find module clusters
function communityDetection(packages) {
  const nodes = packages.map(p => p.name);
  const n = nodes.length;
  if (n === 0) return { communities: [], modularity: 0 };
  
  // Build undirected adjacency for modularity
  const adj = new Map();
  const weights = new Map();
  for (const node of nodes) { adj.set(node, new Set()); weights.set(node, new Map()); }
  for (const p of packages) {
    for (const dep of p.dependencies || []) {
      if (adj.has(dep.to)) {
        adj.get(dep.to).add(p.name);
        adj.get(p.name).add(dep.to);
        const w = 1;
        weights.get(dep.to).set(p.name, (weights.get(dep.to).get(p.name) || 0) + w);
        weights.get(p.name).set(dep.to, (weights.get(p.name).get(dep.to) || 0) + w);
      }
    }
  }
  
  // Simple label propagation community detection
  const community = new Map(nodes.map((n, i) => [n, i]));
  let changed = true;
  let iterations = 0;
  while (changed && iterations < 100) {
    changed = false;
    iterations++;
    for (const node of nodes) {
      const neighborCommunities = new Map();
      for (const neighbor of adj.get(node)) {
        const c = community.get(neighbor);
        const w = weights.get(node).get(neighbor) || 1;
        neighborCommunities.set(c, (neighborCommunities.get(c) || 0) + w);
      }
      if (neighborCommunities.size > 0) {
        const bestComm = [...neighborCommunities.entries()].sort((a, b) => b[1] - a[1])[0][0];
        if (community.get(node) !== bestComm) {
          community.set(node, bestComm);
          changed = true;
        }
      }
    }
  }
  
  // Group by community
  const groups = new Map();
  for (const node of nodes) {
    const c = community.get(node);
    if (!groups.has(c)) groups.set(c, []);
    groups.get(c).push(node);
  }
  
  return { communities: [...groups.values()], communityCount: groups.size, iterations };
}

// Transitive closure - find all reachable dependencies
function transitiveClosure(packages) {
  const nodes = packages.map(p => p.name);
  const adj = new Map();
  for (const node of nodes) adj.set(node, new Set());
  for (const p of packages) {
    for (const dep of p.dependencies || []) {
      if (adj.has(dep.to)) adj.get(dep.to).add(p.name);
    }
  }
  
  // Floyd-Warshall style transitive closure
  const closure = new Map();
  for (const node of nodes) closure.set(node, new Set(adj.get(node)));
  
  let changed = true;
  while (changed) {
    changed = false;
    for (const node of nodes) {
      const current = closure.get(node);
      const toAdd = new Set();
      for (const dep of current) {
        for (const trans of closure.get(dep) || []) {
          if (!current.has(trans)) { toAdd.add(trans); changed = true; }
        }
      }
      for (const t of toAdd) current.add(t);
    }
  }
  
  return nodes.map(node => ({ name: node, reachableCount: closure.get(node).size, reachable: [...closure.get(node)] }));
}

// Coupling metrics - measure inter-module coupling
function couplingAnalysis(packages) {
  const modules = new Set();
  for (const p of packages) {
    const mod = p.name.split('/')[0];
    modules.add(mod);
  }
  
  const coupling = new Map();
  for (const mod of modules) coupling.set(mod, { incoming: 0, outgoing: 0, internal: 0 });
  
  for (const p of packages) {
    const srcMod = p.name.split('/')[0];
    for (const dep of p.dependencies || []) {
      const depMod = dep.to.split('/')[0];
      if (srcMod === depMod) {
        coupling.get(srcMod).internal++;
      } else {
        coupling.get(srcMod).outgoing++;
        if (coupling.has(depMod)) coupling.get(depMod).incoming++;
      }
    }
  }
  
  const results = [...coupling.entries()].map(([mod, data]) => ({
    module: mod,
    ...data,
    instability: data.outgoing + data.incoming > 0 ? Math.round((data.outgoing / (data.incoming + data.outgoing)) * 100) / 100 : 0,
    coupling: data.incoming + data.outgoing
  })).sort((a, b) => b.coupling - a.coupling);
  
  return { modules: results, totalModules: modules.size };
}

// Generate comprehensive advanced report
function generateAdvancedReport(packages) {
  return {
    pageRank: pageRank(packages).slice(0, 5),
    bottlenecks: betweennessCentrality(packages).slice(0, 5),
    circularDependencies: stronglyConnectedComponents(packages),
    communities: communityDetection(packages),
    transitiveClosure: transitiveClosure(packages).map(t => ({ name: t.name, reachableCount: t.reachableCount })).slice(0, 5),
    coupling: couplingAnalysis(packages)
  };
}

export { dependencyTreeAnalysis, conflictDetection, versionCompatibilityAnalysis, pageRank, betweennessCentrality, stronglyConnectedComponents, communityDetection, transitiveClosure, couplingAnalysis, generateAdvancedReport };
import React, { useMemo } from 'react';
import {
  ReactFlow,
  Background,
  Node,
  Edge,
  Handle,
  Position,
  NodeProps,
} from '@xyflow/react';
import {
  Wifi,
  ShieldAlert,
  Laptop,
  Router,
  Skull,
  Globe,
  CheckCircle2,
  Terminal,
} from 'lucide-react';
import { NetworkFlowEvidence, Hotspot } from '../../content/schema';

interface NetworkFlowStageProps {
  evidence: NetworkFlowEvidence;
  foundGoalIds: string[];
  highlightedTargetId: string | null;
  onSelectHotspot: (hotspot: Hotspot) => void;
}

interface CustomNodeData extends Record<string, unknown> {
  label: string;
  sublabel: string;
  role: 'student' | 'router' | 'attacker' | 'website';
  found: boolean;
  hinted: boolean;
  onClick: () => void;
}

const NetworkEntityNode: React.FC<NodeProps<Node<CustomNodeData>>> = ({ data }) => {
  const roleStyles = {
    student: 'bg-sky-50 border-sky-400 text-sky-950',
    router: 'bg-slate-100 border-slate-400 text-slate-800',
    attacker: 'bg-red-500 border-red-700 text-white',
    website: 'bg-indigo-50 border-indigo-400 text-indigo-950',
  };

  const iconMap = {
    student: <Laptop className="w-5 h-5" />,
    router: <Router className="w-5 h-5" />,
    attacker: <Skull className="w-5 h-5" />,
    website: <Globe className="w-5 h-5" />,
  };

  return (
    <button
      type="button"
      onClick={data.onClick}
      className={`px-3.5 py-2.5 rounded-2xl border-2 shadow-md text-left min-w-[148px] transition cursor-pointer ${
        roleStyles[data.role]
      } ${data.found ? 'ring-4 ring-emerald-400' : data.hinted ? 'hint-target-ring' : 'hover:scale-105'}`}
    >
      <Handle type="target" position={Position.Left} className="!bg-slate-400 !w-2 !h-2" />
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {iconMap[data.role]}
          <div>
            <p className="font-display font-bold text-xs leading-tight">{data.label}</p>
            <p className={`font-mono text-[10px] ${data.role === 'attacker' ? 'text-red-100' : 'opacity-70'}`}>
              {data.sublabel}
            </p>
          </div>
        </div>
        {data.found && <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />}
      </div>
      <Handle type="source" position={Position.Right} className="!bg-slate-400 !w-2 !h-2" />
    </button>
  );
};

const nodeTypes = { networkEntity: NetworkEntityNode };

export const NetworkFlowStage: React.FC<NetworkFlowStageProps> = ({
  evidence,
  foundGoalIds,
  highlightedTargetId,
  onSelectHotspot,
}) => {
  const findHotspot = (targetId: string) =>
    evidence.hotspots.find((h) => h.targetId === targetId);

  const isTargetFound = (targetId: string) => {
    const hs = findHotspot(targetId);
    return Boolean(hs?.goalId && foundGoalIds.includes(hs.goalId));
  };

  const trigger = (targetId: string) => {
    const hs = findHotspot(targetId);
    if (hs) onSelectHotspot(hs);
  };

  const nodes: Node<CustomNodeData>[] = useMemo(
    () =>
      evidence.nodes.map((n) => ({
        id: n.id,
        type: 'networkEntity',
        position: { x: n.x, y: n.y },
        draggable: false,
        data: {
          label: n.label,
          sublabel: n.sublabel,
          role: n.role,
          found: isTargetFound(n.id),
          hinted: highlightedTargetId === n.id,
          onClick: () => trigger(n.id),
        },
      })),
    [evidence.nodes, foundGoalIds, highlightedTargetId]
  );

  const edges: Edge[] = useMemo(
    () =>
      evidence.edges.map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        label: e.label,
        animated: Boolean(e.suspicious),
        style: {
          stroke: e.suspicious ? '#EF4444' : '#94A3B8',
          strokeWidth: e.suspicious ? 3 : 2,
        },
        labelStyle: {
          fill: e.suspicious ? '#FCA5A5' : '#94A3B8',
          fontSize: 10,
          fontWeight: 700,
        },
        labelBgStyle: {
          fill: '#0F2235',
          fillOpacity: 0.85,
        },
      })),
    [evidence.edges]
  );

  return (
    <div className="w-full aspect-[16/10] sm:aspect-[16/9] bg-[#0F2235] rounded-3xl border-4 border-[#081523] shadow-game-lg p-3 flex flex-col gap-2.5 overflow-hidden">
      {/* Top Wi-Fi & Browser TLS Certificate Warning Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-2xl bg-[#162F48] border border-slate-700 text-xs">
        <span className="inline-flex items-center gap-1.5 text-amber-300 font-bold">
          <Wifi className="w-4 h-4" />
          {evidence.wifiName}
        </span>

        <button
          type="button"
          onClick={() => trigger('browser-cert')}
          className={`inline-flex items-center gap-2 px-3 py-1 rounded-xl border text-left transition ${
            isTargetFound('browser-cert')
              ? 'bg-emerald-950/80 border-emerald-400 text-emerald-200'
              : highlightedTargetId === 'browser-cert'
                ? 'hint-target-ring bg-red-950 border-amber-400 text-red-100'
                : 'bg-red-950/80 border-red-400/80 hover:border-red-300 text-red-200'
          }`}
        >
          <ShieldAlert className="w-4 h-4 text-red-400 shrink-0" />
          <span className="font-mono text-[11px] font-bold">
            Not Secure (cert=invalid) · {evidence.browserUrl}
          </span>
          {isTargetFound('browser-cert') && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
        </button>
      </div>

      {/* Center Interactive 2D React Flow Network Map */}
      <div className="flex-1 min-h-[190px] rounded-2xl bg-[#132940] border border-slate-700/80 overflow-hidden">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.2 }}
          panOnDrag={false}
          zoomOnScroll={false}
          zoomOnPinch={false}
          zoomOnDoubleClick={false}
          nodesConnectable={false}
          elementsSelectable={false}
          proOptions={{ hideAttribution: true }}
        >
          <Background color="#294866" gap={20} size={1} />
        </ReactFlow>
      </div>

      {/* Bottom Synchronized ARP / HTTP Log Strip */}
      <div className="rounded-2xl bg-[#091522] border border-slate-700/90 p-3 space-y-1.5">
        <div className="flex items-center justify-between text-xs font-extrabold uppercase tracking-wider text-teal-300 px-1.5">
          <span className="flex items-center gap-1.5">
            <Terminal className="w-4 h-4" /> Live Network Capture Log (click suspicious entries)
          </span>
          <span className="text-slate-300 hidden sm:inline">{evidence.certDetail}</span>
        </div>

        <div className="space-y-1">
          {evidence.logs.map((line) => {
            const found = isTargetFound(line.id);
            const hinted = highlightedTargetId === line.id;
            return (
              <button
                key={line.id}
                type="button"
                onClick={() => trigger(line.id)}
                className={`w-full text-left px-3 py-2 rounded-lg font-mono text-xs sm:text-sm flex items-center justify-between gap-2 transition ${
                  found
                    ? 'bg-emerald-950/90 text-emerald-200 ring-1 ring-emerald-400'
                    : hinted
                      ? 'hint-target-ring bg-amber-950/80 text-amber-100'
                      : 'text-slate-100 hover:bg-slate-800/90'
                }`}
              >
                <span className="truncate">
                  <span className="text-slate-400 mr-2">{line.timestamp}</span>
                  {line.text}
                </span>
                {found && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

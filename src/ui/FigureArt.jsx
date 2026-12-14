// Code-native architecture schematics for each case study (ported from the previous portfolio).

export default function FigureArt({ kind }) {
  if (kind === 'nerv-v') return (
    <svg className="case-figure-svg" viewBox="0 0 920 440" role="img" aria-label="Nerv-V 130-nm RISC-V Edge AI and Neuromorphic Coprocessor datapath diagram">
      <defs><marker id="flow-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 8 4 0 8z" fill="currentColor" /></marker></defs>
      <text className="figure-kicker" x="34" y="36">32-BIT RISC-V + SHARED DUAL-LANE CSA/CLA PE + 5-DOMAIN CLOCK GATING</text>
      <rect className="figure-node" x="34" y="72" width="184" height="222" rx="12" />
      <text className="figure-title" x="54" y="110">32-bit RISC-V</text>
      <text className="figure-detail" x="54" y="138">Coprocessor IF</text>
      <text className="figure-detail" x="54" y="164">Zero-Word Skip</text>
      <text className="figure-detail" x="54" y="190">5-Domain Clk Gate</text>
      <text className="figure-detail" x="54" y="216">Operand Isolation</text>
      <path className="figure-line" d="M218 183h38" markerEnd="url(#flow-arrow)" />
      <rect className="figure-node figure-node-hot" x="256" y="72" width="352" height="222" rx="12" />
      <text className="figure-title" x="278" y="108">Shared Dual-Lane PE Datapath</text>
      <text className="figure-detail" x="278" y="134">Carry-Save Tree + 8-bit CLA (−11.5% PE area)</text>
      <text className="figure-detail" x="278" y="164">• 4-bit Dense Integer MAC</text>
      <text className="figure-detail" x="278" y="190">• Multiplier-Free Recurrent Gating</text>
      <text className="figure-detail" x="278" y="216">• 2-bit Ternary Sums &amp; 1-bit LIF Spiking</text>
      <text className="figure-detail" x="278" y="242">• 3.71× higher energy efficiency vs. split PE</text>
      <path className="figure-line" d="M608 183h44" markerEnd="url(#flow-arrow)" />
      <rect className="figure-node figure-node-final" x="652" y="72" width="234" height="222" rx="12" />
      <text className="figure-title" x="674" y="110">State &amp; 16-Way PWL</text>
      <text className="figure-detail" x="674" y="138">Local 8-bit State</text>
      <text className="figure-detail" x="674" y="164">16-Way On-Chip PWL</text>
      <text className="figure-detail" x="674" y="194">0 intermediate weight-</text>
      <text className="figure-detail" x="674" y="214">SRAM state writebacks</text>
      <text className="figure-detail" x="674" y="242">1.19 mW idle (17.0×↓)</text>
      <rect x="34" y="324" width="852" height="72" rx="8" className="figure-band" />
      <text className="figure-band-label" x="56" y="352">SKY130 HD (1.80 V) · 1.80 mm² 46-PAD ESD CHIP (0.6082 mm² MACRO) · 0 DRC / 0 LVS / 0 9-CORNER HOLD</text>
      <text className="figure-band-value" x="56" y="378">0.76–1.18 TOPS/W active · up to 2.22 TOPS/W real-model · 13 models (86M–32.5B, 0 err) · 200 MHz 0-DSP FPGA</text>
    </svg>
  )
  if (kind === 'aurora') return (
    <svg className="case-figure-svg" viewBox="0 0 920 440" role="img" aria-label="AURORA runtime-adaptive mixed-precision edge NPU diagram">
      <defs><marker id="flow-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 8 4 0 8z" fill="currentColor" /></marker></defs>
      <text className="figure-kicker" x="34" y="36">RUNTIME GOVERNOR + 4 MIXED-PRECISION COMPUTE GROUPS</text>
      <rect className="figure-node" x="34" y="76" width="206" height="218" rx="12" />
      <text className="figure-title" x="56" y="118">Runtime Governor</text>
      <text className="figure-detail" x="56" y="146">Dynamic precision</text>
      <text className="figure-detail" x="56" y="172">Lane allocation</text>
      <text className="figure-detail" x="56" y="198">Host-assisted adapt</text>
      <path className="figure-line" d="M240 185h48" markerEnd="url(#flow-arrow)" />
      {[['Group 0 · INT4', '#6fe2c4'], ['Group 1 · INT8', '#8cb9ad'], ['Group 2 · BF16', '#e4c290'], ['Group 3 · Adaptive', '#f0a36c']].map(([label, color], index) => <g key={label} transform={`translate(288 ${76 + index * 56})`}><rect className="figure-lane" width="320" height="44" rx="8" style={{ stroke: color }} /><circle cx="22" cy="22" r="5" fill={color} /><text className="figure-title" x="42" y="27">{label}</text></g>)}
      <path className="figure-line" d="M608 185h48" markerEnd="url(#flow-arrow)" />
      <rect className="figure-node figure-node-final" x="656" y="76" width="230" height="218" rx="12" />
      <text className="figure-title" x="680" y="118">Edge NPU Output</text>
      <text className="figure-detail" x="680" y="148">61.5 useful GOPS</text>
      <text className="figure-detail" x="680" y="176">114,397 images/s</text>
      <text className="figure-detail" x="680" y="204">4,508 numeric checks</text>
      <rect x="34" y="324" width="852" height="72" rx="8" className="figure-band" />
      <text className="figure-band-label" x="56" y="352">SKY130 MAPPED IMPLEMENTATION</text>
      <text className="figure-band-value" x="56" y="378">1,320,398 mapped cells · 105,842 µm² core · INT4 / INT8 / BF16</text>
    </svg>
  )
  if (kind === 'accel') return (
    <svg className="case-figure-svg" viewBox="0 0 920 440" role="img" aria-label="AccelClosure prompt to GDSII flow diagram">
      <defs><marker id="flow-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 8 4 0 8z" fill="currentColor" /></marker><linearGradient id="flow-glow" x1="0" x2="1"><stop stopColor="#6fe2c4" /><stop offset="1" stopColor="#f0a36c" /></linearGradient></defs>
      <path className="figure-line" d="M116 185h92m116 0h92m116 0h92m116 0h92" markerEnd="url(#flow-arrow)" />
      {[['01', 'Prompt', 'natural language'], ['02', 'RTL', 'array + wrapper'], ['03', 'Verify', 'exact + suites'], ['04', 'Synthesize', 'timing + PPA'], ['05', 'Place / route', 'open SKY130'], ['06', 'GDSII', 'layout evidence']].map(([number, title, detail], index) => <g key={number} transform={`translate(${28 + index * 148} 120)`}><rect className={index === 5 ? 'figure-node figure-node-final' : 'figure-node'} width="116" height="132" rx="10" /><text className="figure-index" x="16" y="25">{number}</text><circle className="figure-node-dot" cx="96" cy="24" r="4" /><text className="figure-title" x="16" y="64">{title}</text><text className="figure-detail" x="16" y="89">{detail}</text><text className="figure-detail" x="16" y="106">{index === 5 ? 'final artifact' : 'checkpoint'}</text></g>)}
      <rect x="28" y="311" width="864" height="72" rx="8" className="figure-band" /><text className="figure-band-label" x="52" y="341">CLOSED 4 × 4 · 8 × 8 · 16 × 16 REFERENCES</text><text className="figure-band-value" x="52" y="365">210.57 / 212.00 / 208.18 MHz post-route Fmax · zero setup / hold</text><text className="figure-band-label" x="745" y="341">SKY130HD</text><text className="figure-band-value" x="745" y="365">WS · INT8</text>
    </svg>
  )
  if (kind === 'gemmini') return (
    <svg className="case-figure-svg" viewBox="0 0 920 440" role="img" aria-label="Gemmini systolic array and multiplier datapath diagram">
      <defs><marker id="flow-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 8 4 0 8z" fill="currentColor" /></marker></defs>
      <g transform="translate(54 58)"><text className="figure-kicker" x="0" y="-18">SYSTOLIC ARRAY</text>{Array.from({ length: 64 }, (_, index) => <rect key={index} className={(index % 9 === 0 || index === 27 || index === 36) ? 'figure-cell figure-cell-hot' : 'figure-cell'} x={(index % 8) * 35} y={Math.floor(index / 8) * 35} width="24" height="24" rx="4" />)}<path className="figure-line" d="M10 302V286m0-252V18M10 18h274M10 302h274" markerEnd="url(#flow-arrow)" /></g>
      <g transform="translate(414 82)"><text className="figure-kicker" x="0" y="-22">PE ARITHMETIC</text><rect className="figure-node" width="178" height="62" rx="9" /><text className="figure-title" x="22" y="27">INT8 operands</text><text className="figure-detail" x="22" y="46">signed a × b</text><path className="figure-line" d="M178 31h60" markerEnd="url(#flow-arrow)" /><rect className="figure-node" x="238" width="210" height="62" rx="9" /><text className="figure-title" x="260" y="27">Radix-4 Booth</text><text className="figure-detail" x="260" y="46">four partial products</text><path className="figure-line" d="M343 62v42" markerEnd="url(#flow-arrow)" /><rect className="figure-node" x="238" y="104" width="210" height="62" rx="9" /><text className="figure-title" x="260" y="131">3:2 / 4:2 tree</text><text className="figure-detail" x="260" y="150">four reduction stages</text><path className="figure-line" d="M343 166v42" markerEnd="url(#flow-arrow)" /><rect className="figure-node figure-node-final" x="238" y="208" width="210" height="62" rx="9" /><text className="figure-title" x="260" y="235">Kogge–Stone</text><text className="figure-detail" x="260" y="254">carry-propagate result</text></g>
      <rect x="414" y="374" width="454" height="38" rx="8" className="figure-band" /><text className="figure-band-value" x="436" y="399">16×16 SKY130: −13.49% area · −15.49% cells</text>
    </svg>
  )
  if (kind === 'nce') return (
    <svg className="case-figure-svg" viewBox="0 0 920 440" role="img" aria-label="Eight lane mixed precision neural compute engine diagram">
      <defs><marker id="flow-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 8 4 0 8z" fill="currentColor" /></marker></defs>
      <text className="figure-kicker" x="34" y="36">MIXED-PRECISION LANE FABRIC</text><rect className="figure-node" x="34" y="76" width="156" height="282" rx="12" /><text className="figure-title" x="58" y="117">AXI4-Lite</text><text className="figure-detail" x="58" y="140">control plane</text><text className="figure-detail" x="58" y="172">tensor SRAM</text><text className="figure-detail" x="58" y="198">status + DMA</text><path className="figure-line" d="M190 217h44" markerEnd="url(#flow-arrow)" />
      {[['INT8 × 4', '#6fe2c4'], ['BF16 × 2', '#8cb9ad'], ['BF24', '#e4c290'], ['FP32 ACC', '#f0a36c']].map(([label, color], index) => <g key={label} transform={`translate(234 ${76 + index * 70})`}><rect className="figure-lane" width="346" height="48" rx="8" style={{ stroke: color }} /><circle cx="24" cy="24" r="6" fill={color} /><text className="figure-title" x="47" y="29">{label}</text><path className="figure-line" d="M150 24h152" markerEnd="url(#flow-arrow)" /></g>)}
      <rect className="figure-node figure-node-final" x="620" y="76" width="262" height="282" rx="12" /><text className="figure-title" x="650" y="120">Systolic output</text><text className="figure-detail" x="650" y="148">GEMM / convolution</text><text className="figure-detail" x="650" y="181">8 lanes · packed input</text><text className="figure-detail" x="650" y="214">FP32 accumulation</text><path className="figure-line" d="M650 274h198" /><text className="figure-band-value" x="650" y="307">62 / 62 suites</text><text className="figure-detail" x="650" y="330">1,006 AXI transactions</text>
    </svg>
  )
  if (kind === 'attention') return (
    <svg className="case-figure-svg" viewBox="0 0 920 440" role="img" aria-label="INT4 transformer attention dataflow diagram">
      <defs><marker id="flow-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 8 4 0 8z" fill="currentColor" /></marker></defs>
      <text className="figure-kicker" x="36" y="38">16 × 16 INT4 ATTENTION TILE</text><path className="figure-line" d="M148 194h54m146 0h54m146 0h54m146 0h54" markerEnd="url(#flow-arrow)" />
      {[['Q · Kᵀ', 'INT4 GEMM'], ['scale', 'fixed-point'], ['softmax', 'exact verify'], ['P · V', 'INT4 GEMM'], ['MMIO', '8-bit wrapper']].map(([title, detail], index) => <g key={title} transform={`translate(${36 + index * 176} 132)`}><rect className={index === 2 ? 'figure-node figure-node-hot' : 'figure-node'} width="132" height="124" rx="10" /><text className="figure-title" x="18" y="48">{title}</text><text className="figure-detail" x="18" y="75">{detail}</text><text className="figure-index" x="18" y="103">0{index + 1}</text></g>)}
      <rect x="36" y="314" width="848" height="68" rx="8" className="figure-band" /><text className="figure-band-label" x="58" y="341">CADENCE / GPDK045 SNAPSHOT</text><text className="figure-band-value" x="58" y="365">333.33 MHz · 286,546 cells · 1,201-cycle power run · 3.410 GMAC/s</text>
    </svg>
  )
  if (kind === 'stream' || kind === 'fpga') return (
    <svg className="case-figure-svg" viewBox="0 0 920 440" role="img" aria-label="Streaming line buffer and FPGA resource diagram">
      <defs><marker id="flow-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 8 4 0 8z" fill="currentColor" /></marker></defs>
      <text className="figure-kicker" x="36" y="38">MODEL → WINDOW → PIPELINE → PREDICTION</text><path className="figure-line" d="M144 190h50m156 0h50m156 0h50m156 0h50" markerEnd="url(#flow-arrow)" />
      {[['INT8 model', 'quantized'], ['line buffer', 'sliding window'], ['1D CNN', 'pipelined MAC'], ['PE stream', 'unrolled'], ['output', kind === 'fpga' ? 'Arty S7-35T' : 'real-time']].map(([title, detail], index) => <g key={title} transform={`translate(${36 + index * 176} 128)`}><rect className={index === 4 ? 'figure-node figure-node-final' : 'figure-node'} width="128" height="124" rx="10" /><text className="figure-title" x="16" y="48">{title}</text><text className="figure-detail" x="16" y="76">{detail}</text><text className="figure-index" x="16" y="103">0{index + 1}</text></g>)}
      <rect x="36" y="314" width="848" height="68" rx="8" className="figure-band" /><text className="figure-band-value" x="58" y="342">{kind === 'fpga' ? '3,953 LUTs · 4,506 FFs · 42 DSPs · 33 BRAMs' : '3× lower latency · 0 DSP blocks · 21% lower reported power'}</text><text className="figure-band-label" x="58" y="366">IMPLEMENTATION SNAPSHOT</text>
    </svg>
  )
  return (
    <svg className="case-figure-svg" viewBox="0 0 920 440" role="img" aria-label="ASIC physical design floorplan and signoff checks">
      <text className="figure-kicker" x="36" y="38">RTL → SYNTHESIS → PLACE / ROUTE → CHECKS</text><rect className="figure-floorplan" x="64" y="76" width="374" height="274" rx="8" /><rect className="figure-macro" x="92" y="108" width="116" height="82" rx="4" /><rect className="figure-macro" x="230" y="108" width="178" height="36" rx="4" /><rect className="figure-macro" x="230" y="162" width="80" height="156" rx="4" /><rect className="figure-macro" x="326" y="162" width="82" height="156" rx="4" /><path className="figure-route" d="M208 149h22M310 144v18M310 318v-18M208 231h22" /><text className="figure-title" x="92" y="335">core / macros / routes</text><path className="figure-line" d="M474 212h64" markerEnd="url(#flow-arrow)" /><g transform="translate(568 92)">{[['Timing', '0 setup / hold'], ['Physical', '0 DRC / antenna'], ['Layout', kind === 'cnn' ? 'Cadence GPDK045' : kind === 'physical' ? 'GDSII evidence' : 'open flow']].map(([title, detail], index) => <g key={title} transform={`translate(0 ${index * 78})`}><rect className="figure-node figure-node-final" width="292" height="56" rx="8" /><circle className="figure-node-dot" cx="24" cy="28" r="5" /><text className="figure-title" x="44" y="25">{title}</text><text className="figure-detail" x="44" y="43">{detail}</text></g>)}</g>
    </svg>
  )
}

/** Drawing of a stand on a shop counter, with the phone held to it or set aside. */
export function CounterScene({ tapped }: { tapped: boolean }) {
  return (
<svg viewBox="0 0 600 560" role="img" aria-label="An FRreviews stand on a shop counter with a phone held beside it" className="mx-auto block w-full max-w-[620px]">
<ellipse cx="205" cy="538" rx="185" ry="15" fill="#d99f0c" />
<path d="M50 510 H350 L372 538 H28 Z" fill="#c9dafc" />
<path d="M28 538 H372 V546 H28 Z" fill="#8fb0f2" />
<rect x="62" y="96" width="284" height="420" rx="22" fill="#8fb0f2" />
<rect x="54" y="92" width="284" height="420" rx="22" fill="#ffffff" />
<text x="196" y="146" textAnchor="middle" fontSize="19" fontWeight="600" fill="#43507a">Chai Corner, F-7</text>
<text x="196" y="190" textAnchor="middle" fontSize="29" fontWeight="800" fill="#0d1b3d" letterSpacing="-0.5">How was it today?</text>
<circle cx="196" cy="290" r="72" fill="#1d4ed8" />
<g fill="none" stroke="#ffffff" strokeWidth="9" strokeLinecap="round"><path d="M172 274 Q182 290 172 306" /><path d="M192 262 Q210 290 192 318" /><path d="M212 250 Q238 290 212 330" /></g>
<text x="196" y="400" textAnchor="middle" fontSize="21" fontWeight="700" fill="#0d1b3d">Hold your phone here</text>
<g fill="#0d1b3d"><path fillRule="evenodd" d="M90 428h22v22h-22zM95 433h12v12h-12z" /><path fillRule="evenodd" d="M128 428h22v22h-22zM133 433h12v12h-12z" /><path fillRule="evenodd" d="M90 466h22v22h-22zM95 471h12v12h-12z" /><path d="M116 430h6v8h-6zM118 444h8v6h-8zM116 456h10v6h-10zM130 456h6v10h-6zM142 456h8v6h-8zM118 470h6v8h-6zM130 472h10v6h-10zM144 468h6v10h-6zM120 482h12v6h-12zM138 482h12v6h-12zM92 455h8v6h-8z" /></g>
<text x="168" y="454" fontSize="17" fontWeight="600" fill="#43507a">Or scan with</text>
<text x="168" y="476" fontSize="17" fontWeight="600" fill="#43507a">your camera</text>
<g className="transition-transform duration-500 ease-out motion-reduce:transition-none" style={{ transform: tapped ? "translate(-26px, 0px)" : "translate(22px, -40px)" }}>
<rect x="352" y="70" width="218" height="430" rx="34" fill="#0a1530" />
<rect x="362" y="80" width="198" height="410" rx="25" fill={tapped ? "#ffffff" : "#3f6fe8"} />
<rect x="433" y="90" width="56" height="13" rx="7" fill="#0a1530" />
{tapped ? (<>
<text x="380" y="140" fontSize="16" fill="#43507a">Google review</text>
<text x="380" y="166" fontSize="23" fontWeight="800" fill="#0d1b3d">Chai Corner</text>
<g fill="none" stroke="#0d1b3d" strokeWidth="2" strokeLinejoin="round">
{[0, 1, 2, 3, 4].map((i) => (<path key={i} transform={`translate(${395 + i * 33} 197)`} d="M0 -13 L3.8 -4.6 L13 -4 L6 2.2 L8 11 L0 6.4 L-8 11 L-6 2.2 L-13 -4 L-3.8 -4.6 Z" />))}
</g>
<rect x="380" y="224" width="162" height="104" rx="12" fill="#eaf0ff" />
<text x="393" y="250" fontSize="15" fill="#43507a">Share your visit</text>
<rect x="380" y="342" width="162" height="44" rx="12" fill="#1d4ed8" />
<text x="461" y="370" textAnchor="middle" fontSize="17" fontWeight="700" fill="#ffffff">Post</text>
<text x="461" y="424" textAnchor="middle" fontSize="15" fontWeight="600" fill="#1d4ed8">Message the owner</text>
</>) : (<>
<text x="461" y="190" textAnchor="middle" fontSize="58" fontWeight="700" fill="#ffffff">4:15</text>
<text x="461" y="222" textAnchor="middle" fontSize="17" fill="#ffffff">Saturday</text>
</>)}
</g>
</svg>
  );
}

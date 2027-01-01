const items=[
 {id:"dashboard",title:"Dashboard",children:[]},
 {id:"disposition",title:"Disposition",children:[["hours","Arbeitszeiten"],["tour-list","Tourenliste"],["drivers","Fahrer"],["tour-pharmacies","Touren & Apotheken"],["monthly-report","Monatsbericht"]]},
 {id:"fleet",title:"Fuhrpark",children:[["vehicles","Fahrzeuge & Touren"],["workshop","Werkstatt & Lager"]]},
 {id:"billing",title:"Abrechnung",children:[["special-trips","Sonderfahrten"],["zipmend","Zipmend"]]},
 {id:"finance",title:"Finanzen",children:[["tour-prices","Tourpreise"],["extras-deductions","Zuschläge & Abzüge"],["monthly-settlement","Monatsabrechnung"],["invoices","Rechnungen"],["subcontractors","Subunternehmer"]]},
 {id:"administration",title:"Verwaltung",children:[["users-rights","Benutzer & Rechte"]]}
];
export function createNavigation(active="dashboard",onNavigate=()=>{}){
 const nav=document.createElement("nav");nav.className="sidebar-navigation";
 const label=document.createElement("div");label.className="navigation-title";label.textContent="HAUPTMENÜ";nav.append(label);
 for(const item of items){
  const group=document.createElement("div");group.className="navigation-group";
  const b=document.createElement("button");b.type="button";b.className="navigation-item"+(active===item.id?" active":"");b.textContent=item.title;b.setAttribute("aria-current",active===item.id?"page":"false");
  if(item.children.length){const marker=document.createElement("span");marker.className="navigation-chevron";marker.textContent="›";b.append(marker);b.setAttribute("aria-expanded",String(active===item.id));}
  b.addEventListener("click",()=>onNavigate(item.id));group.append(b);
  if(item.children.length){const sub=document.createElement("div");sub.className="navigation-subitems"+(active===item.id?" expanded":"");for(const [id,title] of item.children){const child=document.createElement("button");child.type="button";child.className="navigation-subitem";child.textContent=title;child.addEventListener("click",()=>onNavigate(item.id,id));sub.append(child);}group.append(sub);}
  nav.append(group);
 }
 return nav;
}
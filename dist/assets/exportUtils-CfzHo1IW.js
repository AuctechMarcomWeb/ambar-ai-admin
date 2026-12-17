import{E as R,a as A,u as f,b as L}from"./jspdf.plugin.autotable-BC5BW4po.js";import{e as v}from"./vendor-react-4zOvUW8u.js";import{z as u}from"./index-Czz_9fSj.js";var E={exports:{}};(function(b,d){(function(l,n){n()})(v,function(){function l(e,t){return typeof t>"u"?t={autoBom:!1}:typeof t!="object"&&(console.warn("Deprecated: Expected third argument to be a object"),t={autoBom:!t}),t.autoBom&&/^\s*(?:text\/\S*|application\/xml|\S*\/\S*\+xml)\s*;.*charset\s*=\s*utf-8/i.test(e.type)?new Blob(["\uFEFF",e],{type:e.type}):e}function n(e,t,i){var o=new XMLHttpRequest;o.open("GET",e),o.responseType="blob",o.onload=function(){h(o.response,t,i)},o.onerror=function(){console.error("could not download file")},o.send()}function c(e){var t=new XMLHttpRequest;t.open("HEAD",e,!1);try{t.send()}catch{}return 200<=t.status&&299>=t.status}function a(e){try{e.dispatchEvent(new MouseEvent("click"))}catch{var t=document.createEvent("MouseEvents");t.initMouseEvent("click",!0,!0,window,0,0,0,80,20,!1,!1,!1,!1,0,null),e.dispatchEvent(t)}}var s=typeof window=="object"&&window.window===window?window:typeof self=="object"&&self.self===self?self:typeof v=="object"&&v.global===v?v:void 0,w=s.navigator&&/Macintosh/.test(navigator.userAgent)&&/AppleWebKit/.test(navigator.userAgent)&&!/Safari/.test(navigator.userAgent),h=s.saveAs||(typeof window!="object"||window!==s?function(){}:"download"in HTMLAnchorElement.prototype&&!w?function(e,t,i){var o=s.URL||s.webkitURL,r=document.createElement("a");t=t||e.name||"download",r.download=t,r.rel="noopener",typeof e=="string"?(r.href=e,r.origin===location.origin?a(r):c(r.href)?n(e,t,i):a(r,r.target="_blank")):(r.href=o.createObjectURL(e),setTimeout(function(){o.revokeObjectURL(r.href)},4e4),setTimeout(function(){a(r)},0))}:"msSaveOrOpenBlob"in navigator?function(e,t,i){if(t=t||e.name||"download",typeof e!="string")navigator.msSaveOrOpenBlob(l(e,i),t);else if(c(e))n(e,t,i);else{var o=document.createElement("a");o.href=e,o.target="_blank",setTimeout(function(){a(o)})}}:function(e,t,i,o){if(o=o||open("","_blank"),o&&(o.document.title=o.document.body.innerText="downloading..."),typeof e=="string")return n(e,t,i);var r=e.type==="application/octet-stream",_=/constructor/i.test(s.HTMLElement)||s.safari,x=/CriOS\/[\d]+/.test(navigator.userAgent);if((x||r&&_||w)&&typeof FileReader<"u"){var m=new FileReader;m.onloadend=function(){var p=m.result;p=x?p:p.replace(/^data:[^;]*;/,"data:attachment/file;"),o?o.location.href=p:location=p,o=null},m.readAsDataURL(e)}else{var j=s.URL||s.webkitURL,y=j.createObjectURL(e);o?o.location=y:location.href=y,o=null,setTimeout(function(){j.revokeObjectURL(y)},4e4)}});s.saveAs=h.saveAs=h,b.exports=h})})(E);var k=E.exports;const U=(b,d,l="Report")=>{try{switch(b){case"excel":{const n=f.json_to_sheet(d),c=f.book_new();f.book_append_sheet(c,n,l);const a=L(c,{bookType:"xlsx",type:"array"}),s=new Blob([a],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8"});k.saveAs(s,`${l}.xlsx`),u.success("Excel exported successfully");break}case"csv":{const n=f.json_to_sheet(d),c=f.sheet_to_csv(n),a=new Blob([c],{type:"text/csv;charset=utf-8;"});k.saveAs(a,`${l}.csv`),u.success("CSV exported successfully");break}case"pdf":{const n=new R,c=[Object.keys(d[0]||{})],a=d.map(s=>Object.values(s));A(n,{head:c,body:a}),n.save(`${l}.pdf`),u.success("PDF exported successfully");break}case"print":{const n=window.open("","_blank"),c=Object.keys(d[0]||{}),a=`
          <html>
            <body>
              <h2>${l}</h2>
              <table border="1" width="100%">
                <thead>
                  <tr>
                    ${c.map(s=>`<th>${s}</th>`).join("")}
                  </tr>
                </thead>

                <tbody>
                  ${d.map(s=>`
                    <tr>
                      ${Object.values(s).map(w=>`<td>${w}</td>`).join("")}
                    </tr>
                  `).join("")}
                </tbody>
              </table>
            </body>
          </html>
        `;n.document.write(a),n.document.close(),n.print(),u.success("Print started");break}default:u.error("Invalid export type")}}catch(n){console.error(n),u.error("Export failed")}};export{U as h};

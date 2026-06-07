// SupplierWrapper.jsx
// Embeds SupplierPurchaseManagement with its internal sidebar hidden
import SupplierPurchaseManagement from "./SupplierPurchaseManagement";

const EMBED_CSS = `
/* Strip SPM's internal layout to fit our shell */
.spm-app{display:block!important}
.spm-sb{display:none!important}
.spm-main{margin-left:0!important}
.spm-topbar{display:none!important}
.spm-body{padding:22px 28px!important}
`;

export default function SupplierWrapper() {
  return (
    <>
      <style>{EMBED_CSS}</style>
      <SupplierPurchaseManagement />
    </>
  );
}

// ReportWrapper.jsx
// Embeds ReportDashboard with its internal sidebar/topbar hidden
import ReportDashboard from "./ReportDashboard";

const EMBED_CSS = `
/* Strip RD's internal layout to fit our shell */
.rd-app{display:block!important}
.rd-sidebar{display:none!important}
.rd-main{margin-left:0!important}
.rd-topbar{display:none!important}
.rd-body{padding:22px 28px!important}
`;

export default function ReportWrapper({ user }) {
  return (
    <>
      <style>{EMBED_CSS}</style>
      <ReportDashboard user={user} />
    </>
  );
}

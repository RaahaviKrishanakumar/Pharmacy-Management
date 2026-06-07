// UserWrapper.jsx
// Embeds UserManagement content without its own sidebar/topbar
import UserManagementApp from "./UserManagement";

// CSS to neutralize the UserManagement internal app shell
const EMBED_CSS = `
/* Neutralize UM's own layout when embedded */
.um-embedded .app{display:block!important;min-height:unset}
.um-embedded .sidebar{display:none!important}
.um-embedded .main{margin-left:0!important}
.um-embedded .topbar{display:none!important}
`;

export default function UserWrapper({ role, user }) {
  return (
    <div className="um-embedded">
      <style>{EMBED_CSS}</style>
      <UserManagementApp embeddedRole={role} />
    </div>
  );
}

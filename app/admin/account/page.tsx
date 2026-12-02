import {
  PasswordForm,
  ProfileForm,
  SessionsList,
} from "@/components/admin/AccountForms";
import { requirePage } from "@/lib/admin/guard";
import { listSessions } from "@/lib/admin/auth";
import { logoutAction } from "@/lib/admin/actions";
import { SubmitButton } from "@/components/admin/ui";

export const metadata = { title: "Account · Clinic admin" };

export default async function AdminAccountPage() {
  const { account, session } = await requirePage();
  const sessions = listSessions(account.id).map((item) => ({
    id: item.id,
    createdAt: item.createdAt,
    lastSeenAt: item.lastSeenAt,
    expiresAt: item.expiresAt,
    userAgent: item.userAgent,
    ip: item.ip,
    current: item.id === session.id,
  }));

  return (
    <div>
      <h1 className="admin-h1">Account</h1>
      <p className="admin-lede">
        Your profile, password and the sessions currently allowed to use this panel.
        Only your own account is ever read here.
      </p>

      <section className="admin-section">
        <div className="admin-section-head">
          <div>
            <h2 className="admin-h2">Profile</h2>
            <p className="admin-h2-hint">The name and email shown on this panel.</p>
          </div>
        </div>
        <ProfileForm account={account} />
      </section>

      <section className="admin-section">
        <div className="admin-section-head">
          <div>
            <h2 className="admin-h2">Password</h2>
            <p className="admin-h2-hint">
              Stored as a scrypt hash in <code>data/cms/account.json</code> — the
              panel never keeps or displays the plaintext.
            </p>
          </div>
        </div>
        <PasswordForm />
      </section>

      <section className="admin-section">
        <div className="admin-section-head">
          <div>
            <h2 className="admin-h2">Active sessions</h2>
            <p className="admin-h2-hint">
              Sessions last seven days. Revoking one signs that device out on its next
              request.
            </p>
          </div>
        </div>
        <SessionsList sessions={sessions} currentId={session.id} />
      </section>

      <section className="admin-section">
        <div className="admin-section-head">
          <div>
            <h2 className="admin-h2">Sign out</h2>
            <p className="admin-h2-hint">
              Ends this session and returns you to the sign-in screen.
            </p>
          </div>
        </div>
        <form action={logoutAction}>
          <SubmitButton variant="ghost" pendingLabel="Signing out…">
            Sign out of this device
          </SubmitButton>
        </form>
      </section>
    </div>
  );
}

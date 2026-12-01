// lib/auth/adminPage.js — gives every admin page the signed-in admin before it is sent
// to the browser. The menu in the side bar depends on who is signed in (their name and
// what their role may open), so without this it was empty until the browser had asked
// for the session, and then appeared. With it the side bar is in the page from the start.
//
// Use in a page:  export { getAdminProps as getServerSideProps } from '@/lib/auth/adminPage';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth/authOptions';

export async function getAdminProps({ req, res }) {
  const session = await getServerSession(req, res, authOptions);
  // The session must be plain data. Signed-out visitors never get here (middleware sends
  // them to the sign-in page), and the APIs check the account again anyway.
  return { props: { session: session ? JSON.parse(JSON.stringify(session)) : null } };
}

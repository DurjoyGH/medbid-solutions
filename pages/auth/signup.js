import Head from 'next/head';
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth/authOptions";
import AuthLayout from '@/components/auth/AuthLayout';
import AuthHeader from '@/components/auth/AuthHeader';
import SignupForm from '@/components/auth/SignupForm';
import { authContent } from '@/data/auth/authContent';

export default function SignupPage() {
  const content = authContent.signup;

  return (
    <>
    <Head>
          <meta name="robots" content="noindex, nofollow" />
    </Head>
    <AuthLayout>
      <AuthHeader eyebrow={content.eyebrow} title={content.title} subtitle={content.subtitle} />
      <SignupForm />
    </AuthLayout>
    </>
  );
}

export async function getServerSideProps(context) {
  const session = await getServerSession(context.req, context.res, authOptions);
  
  if (session) {
    return {
      redirect: {
        destination: session.user?.accountType === 'admin' ? '/admin' : '/account',
        permanent: false,
      },
    };
  }

  return {
    props: {},
  };
}
"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { LoadingSpinner } from "@/components/Loading";

const page = () => {
  const session = useSession();
  useEffect(() => {
    console.log(session);
  }, [session, session.status]);

  return (
    <div className="w-96 h-96">
      <div className="border-2 border-black">
        {session.status == 'loading' ? (
          <LoadingSpinner />
        ) : session.status == 'authenticated' ? (
          <div>
            <div>{session.data?.user.name}</div>
            <div>{session.data?.user.email}</div>
          </div>
          ) : (
            <div>You are not loggedIn</div>
          ) 
        }
      </div>
    </div>
  );
};

export default page;

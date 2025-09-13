import { TeamCard } from "./TeamMember";
function About() {



  return (
    <>
      <h1 className="font-bold text-white text-center text-5xl">
        Meet Our Team!
      </h1>
      <div className="py-20 sm:py-25 flex gap-10 flex-wrap justify-center align-center">
        <TeamCard member={ahad} />
        <TeamCard member={danish} />
        <TeamCard member={abubakar} />
        <TeamCard member={arsal} />
        <TeamCard member={muneeb} />
      </div>
    </>
  );
}
export { About };

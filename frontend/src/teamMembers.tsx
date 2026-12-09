import type { TeamMember } from "./api";

interface TeamMembersProps {
    members: TeamMember[];
}
export default function TeamMembers({ members }: TeamMembersProps) {
    if (members.length === 0) {
        return <p>No team members found.</p>;
    }

    return (
        <div>
            <h1>{members[0].teamName}</h1>

            {members.map(member => (
                <p key={member.id}>
                    {member.memberName}
                </p>
            ))}
        </div>
    );
}
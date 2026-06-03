export const MEMBER_CREATED_EVENT = "member.created";
export const MEMBER_SELF_REGISTERED_EVENT = "member.self_registered";

export type MemberCreatedEvent = {
  clubId: string;
  memberId: string;
  name: string;
  teamIds: string[];
};

export type MemberSelfRegisteredEvent = {
  clubId: string;
  memberId: string;
  name: string;
};

import { Exclude, Expose } from "class-transformer";

@Expose()
export class MeResponseDto {
  @Expose({ name: "userId" })
  userId!: string;

  @Expose({ name: "clubId" })
  clubId?: string;

  @Expose()
  role!: string;

  @Exclude()
  internalNote?: string;

  static fromUser(user: {
    sub: string;
    club_id?: string;
    role: string;
  }): MeResponseDto {
    const dto = new MeResponseDto();
    dto.userId = user.sub;
    dto.clubId = user.club_id;
    dto.role = user.role;
    dto.internalNote = "hidden";
    return dto;
  }
}

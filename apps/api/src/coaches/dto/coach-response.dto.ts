import { Expose } from "class-transformer";

@Expose()
export class CoachResponseDto {
  @Expose()
  userId!: string;

  @Expose()
  phone!: string;

  @Expose()
  teamIds!: string[];

  static fromRecord(record: {
    userId: string;
    phone: string;
    teamIds: string[];
  }): CoachResponseDto {
    const dto = new CoachResponseDto();
    dto.userId = record.userId;
    dto.phone = record.phone;
    dto.teamIds = record.teamIds;
    return dto;
  }
}

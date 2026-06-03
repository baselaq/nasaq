import type { AttendanceRecordEntity } from "../entities/attendance-record.entity.js";

export const ATTENDANCE_REPOSITORY = Symbol("ATTENDANCE_REPOSITORY");

export type SaveAttendanceInput = {
  eventId: string;
  memberId: string;
  status: AttendanceRecordEntity["status"];
  markedByUserId: string;
  clientTimestamp: Date;
};

export interface AttendanceRepository {
  findByEventId(
    databaseName: string,
    eventId: string,
  ): Promise<AttendanceRecordEntity[]>;
  save(
    databaseName: string,
    input: SaveAttendanceInput,
  ): Promise<AttendanceRecordEntity>;
  findByMemberId(
    databaseName: string,
    memberId: string,
  ): Promise<AttendanceRecordEntity[]>;
}

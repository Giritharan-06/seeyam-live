"use client";

import { useCatalogOptions } from "./CatalogOptions";

export default function ReportCourseSelect({ selected }: { selected: string }) {
  const { courses } = useCatalogOptions();
  return (
    <select key={selected} name="course" defaultValue={selected}>
      <option value="">All</option>
      {courses.map(course => <option key={course.id} value={course.id}>{course.title}</option>)}
    </select>
  );
}

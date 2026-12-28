import { yearNames, yearsFor, type Student } from "@/lib/model";

export default function DepartmentYear({
  dept,
  year,
  change,
}: {
  dept: string;
  year: Student["year"];
  change: (year: Student["year"]) => void;
}) {
  return (
    <label>
      Year
      {dept === "fy" ? (
        <>
          <input readOnly value={yearNames.FE} />
          <input name="year" type="hidden" value="FE" />
        </>
      ) : (
        <select name="year" value={year} required onChange={(e) => change(e.target.value as Student["year"])}>
          {yearsFor(dept).map((y) => (
            <option key={y} value={y}>
              {yearNames[y]}
            </option>
          ))}
        </select>
      )}
    </label>
  );
}

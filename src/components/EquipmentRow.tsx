// อุปกรณ์หนึ่งแถว (หน้าตาจาก Lab 3 ให้ไว้ ปุ่มยังกดไม่ได้ผล)
//
// CP3
//   - useMutation 3 ตัว: borrow, giveBack, remove (return เป็นคำสงวน ตั้งชื่อตัวแปรไม่ได้)
//     mutationFn เรียกฟังก์ชันจาก ../api
//     onSuccess คืนผลของ queryClient.invalidateQueries({ queryKey: ["items"] })
//   - ใส่ onClick ให้ปุ่ม เช่น onClick={() => borrow.mutate(item.id)}
//     และ disabled ระหว่างที่ isPending
//   - ผิดพลาดให้แสดง <span role="alert">ข้อความจาก server</span> ในแถวนี้
// อุปกรณ์หนึ่งแถว (หน้าตาจาก Lab 3 ให้ไว้ ปุ่มยังกดไม่ได้ผล)
//
// CP3
//   - useMutation 3 ตัว: borrow, giveBack, remove (return เป็นคำสงวน ตั้งชื่อตัวแปรไม่ได้)
//     mutationFn เรียกฟังก์ชันจาก ../api
//     onSuccess คืนผลของ queryClient.invalidateQueries({ queryKey: ["items"] })
//   - ใส่ onClick ให้ปุ่ม เช่น onClick={() => borrow.mutate(item.id)}
//     และ disabled ระหว่างที่ isPending
//   - ผิดพลาดให้แสดง <span role="alert">ข้อความจาก server</span> ในแถวนี้
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { borrowRequest, removeRequest, returnRequest } from "../api";
import type { Equipment } from "../types";
import "./EquipmentRow.css";

const USER_ID = "ก้อง";

interface RowProps {
  item: Equipment;
}

export function EquipmentRow({ item }: RowProps) {
  const queryClient = useQueryClient();
  const free = item.status === "available";

  const invalidateItems = () =>
    queryClient.invalidateQueries({ queryKey: ["items"] });

  const borrow = useMutation({
    mutationFn: (id: Equipment["id"]) => borrowRequest(id, USER_ID),
    onSuccess: () => invalidateItems(),
  });

  const giveBack = useMutation({
    mutationFn: (id: Equipment["id"]) => returnRequest(id),
    onSuccess: () => invalidateItems(),
  });

  const remove = useMutation({
    mutationFn: (id: Equipment["id"]) => removeRequest(id),
    onSuccess: () => invalidateItems(),
  });

  const busy = borrow.isPending || giveBack.isPending || remove.isPending;
  const error = borrow.error ?? giveBack.error ?? remove.error;

  const resetErrors = () => {
    borrow.reset();
    giveBack.reset();
    remove.reset();
  };

  return (
    <li className={free ? "row free" : "row busy"}>
      {item.name} · {free ? "ว่าง" : `${item.borrowedBy ?? "-"}ยืม`}
      {free ? (
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            resetErrors();
            borrow.mutate(item.id);
          }}
        >
          ยืม
        </button>
      ) : (
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            resetErrors();
            giveBack.mutate(item.id);
          }}
        >
          คืน
        </button>
      )}
      <button
        type="button"
        disabled={busy}
        onClick={() => {
          resetErrors();
          remove.mutate(item.id);
        }}
      >
        ลบ
      </button>
      {error && (
        <span role="alert">
          {error instanceof Error ? error.message : String(error)}
        </span>
      )}
    </li>
  );
}
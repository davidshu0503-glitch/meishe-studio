-- 當日預約：今天也可以線上預約，但只接受「現在（台灣時間）＋緩衝分鐘數」之後的時段。
-- 緩衝分鐘數取自 settings.booking.same_day_lead_minutes（預設 60）；
-- settings.booking.same_day = false 時恢復「只能預約明天以後」。
-- 作法：把 create_booking 裡原本「請選擇明天以後的日期」那一行換掉，其餘不變。可重複執行。
do $$
declare
  d text;
  sig regprocedure := 'public.create_booking(text, date, text, text, text, text, text, text, text, text)'::regprocedure;
  old_line text := $q$if p_date <= public.tw_today() then raise exception '請選擇明天以後的日期'; end if;$q$;
  new_line text := $q$if p_date < public.tw_today() then raise exception '不能預約過去的日期'; end if;
    if p_date = public.tw_today() then
      if coalesce((v_cfg ->> 'same_day')::boolean, true) = false then raise exception '請選擇明天以後的日期'; end if;
      if (p_date + p_time::time) < ((now() at time zone 'Asia/Taipei') + make_interval(mins => coalesce((v_cfg ->> 'same_day_lead_minutes')::int, 60))) then
        raise exception '當日預約請選擇 % 分鐘後的時段，急件請直接來電', coalesce((v_cfg ->> 'same_day_lead_minutes')::int, 60);
      end if;
    end if;$q$;
begin
  d := pg_get_functiondef(sig);
  if position(old_line in d) = 0 then
    raise notice 'create_booking 已經是當日預約版本，或內容與預期不同，未變更';
    return;
  end if;
  execute replace(d, old_line, new_line);
end $$;

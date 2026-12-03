-- Pending feedback with everything needed to rewrite the answer.
select f.id as feedback_id, f.created_at, q.id as question_id, q.text as question,
       v.version as feedback_on_version,
       (select body from interview_versions lv where lv.question_id = q.id order by version desc limit 1) as latest_body,
       (select max(version) from interview_versions lv where lv.question_id = q.id) as latest_version,
       f.text as feedback
from interview_feedback f
join interview_questions q on q.id = f.question_id
left join interview_versions v on v.id = f.version_id
where f.status = 'pending'
order by f.created_at;

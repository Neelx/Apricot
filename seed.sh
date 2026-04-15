export $(grep -v '^#' .env | xargs)
npm run db:seed

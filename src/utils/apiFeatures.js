

export class ApiFeatures {
    constructor(mongooseQuery, queryString) {
        this.mongooseQuery = mongooseQuery
        this.queryString = queryString
    }

    pagination(defaultLimit = 10) {
        let page = Number(this.queryString.page) || 1;
        if ( page < 0 ) page = 1;
        const limit = Number(this.queryString.limit) || defaultLimit;
        const skip = (page - 1) * limit;
        // this.page = page;
        this.mongooseQuery = this.mongooseQuery.skip(skip).limit(limit);
        this.paginationData = { page, limit };
        return this
    }
    

    filter() {
        const queryObj = { ...this.queryString }; // Shallow copy
        const excludedFields = ['page', 'limit', 'sort', 'fields', 'keyword', 'search'];
        excludedFields.forEach(field => delete queryObj[field]);
        const allowedFilters = ['price', 'ratingsAverage', 'createdAt', 'name'];
        Object.keys(queryObj).forEach(key => {
            if (!allowedFilters.includes(key)) delete queryObj[key];
        });
        let queryStr = JSON.stringify(queryObj);
        queryStr = queryStr.replace(/\b(gte|gt|lte|lt)\b/g, match => `$${match}`);
        this.mongooseQuery = this.mongooseQuery.find(JSON.parse(queryStr));
        return this;
    }


    sort () {
        if ( this.queryString.sort ) {
            const sortBy = this.queryString.sort.split(',').join(' ');
            this.mongooseQuery = this.mongooseQuery.sort(sortBy);
        } else {
            this.mongooseQuery.sort('-createdAt');
        }
        return this;
    }

    fields () {
        if ( this.queryString.fields ) {
            const fields = this.queryString.fields.split(',').join(' ');
            this.mongooseQuery = this.mongooseQuery.select(fields);
        } else {
            this.mongooseQuery = this.mongooseQuery.select('-__v');
        }
        return this;
    }

    search (searchFields = []) {
        const keyword = this.queryString.search || this.queryString.keyword;
        if ( keyword && searchFields.length > 0 ) {
            const orConditions = searchFields.map((field) => ({
                [field]: { $regex: keyword, $options: 'i' },
            }));
            this.mongooseQuery = this.mongooseQuery.find({ $or: orConditions });
        }
        return this;
    }  


}